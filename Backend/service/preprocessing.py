"""
Preprocessing for inference — mirrors Preprocessing.ipynb exactly,
minus the training-time data augmentation (pitch-shift / time-stretch),
which should never be applied to real inference input.
"""
import io

import numpy as np
import librosa
from PIL import Image
from pydub import AudioSegment

SAMPLE_RATE = 16000
CHUNK_SIZE = 5.0
CHUNK_SAMPLES = int(SAMPLE_RATE * CHUNK_SIZE)
N_MELS = 128


def _normalize(x: np.ndarray) -> np.ndarray:
    if x.max() == x.min():
        return np.zeros_like(x)
    return (x - x.min()) / (x.max() - x.min())


def _resize_to_mel(arr: np.ndarray, target_time: int, target_rows: int = 128) -> np.ndarray:
    img = Image.fromarray((arr * 255).astype(np.uint8))
    img_resized = img.resize((target_time, target_rows), Image.BILINEAR)
    return np.array(img_resized) / 255.0


def _load_audio(audio_bytes: bytes, sr: int = SAMPLE_RATE) -> np.ndarray:
    """
    Decodes raw uploaded audio bytes into a mono float32 waveform at `sr` Hz.

    Uses pydub (backed by ffmpeg) rather than librosa.load()'s default
    soundfile backend, because soundfile/libsndfile can only read
    uncompressed/simple containers (WAV, FLAC, OGG) and cannot decode
    M4A/AAC — which is exactly what expo-audio's HIGH_QUALITY preset
    records on both iOS and Android. ffmpeg understands M4A/AAC (and
    basically everything else), so this covers the actual mobile upload
    format plus any other format a client might send.

    Requires ffmpeg to be installed on the host (e.g. `brew install ffmpeg`)
    and pydub to be installed (`pip install pydub`).
    """
    try:
        segment = AudioSegment.from_file(io.BytesIO(audio_bytes))
    except Exception as e:
        raise ValueError(f"Could not decode audio file: {e}")

    segment = segment.set_frame_rate(sr).set_channels(1)

    samples = np.array(segment.get_array_of_samples()).astype(np.float32)

    # pydub gives raw PCM ints (width depends on source, usually 16-bit);
    # normalize to [-1, 1] float to match librosa.load()'s output convention,
    # since get_spectrogram()/librosa.feature.* expect float waveforms.
    max_val = float(1 << (8 * segment.sample_width - 1))
    samples = samples / max_val

    return samples


def get_spectrogram(audio: np.ndarray) -> np.ndarray:
    """
    Builds the 4-channel feature stack the model was trained on:
    [log-mel spectrogram, MFCC, delta-MFCC, spectral contrast], each
    normalized to [0, 1] and resized to (128, T). Same logic as the
    get_spectrogram() cell in Preprocessing.ipynb.
    """
    mel_spec = librosa.feature.melspectrogram(
        y=audio, sr=SAMPLE_RATE, n_mels=N_MELS, fmax=8000
    )
    log_mel = librosa.power_to_db(mel_spec, ref=np.max)

    mfcc = librosa.feature.mfcc(y=audio, sr=SAMPLE_RATE, n_mfcc=40)
    delta_mfcc = librosa.feature.delta(mfcc)

    log_mel_norm = _normalize(log_mel)
    mfcc_norm = _normalize(mfcc)
    delta_mfcc_norm = _normalize(delta_mfcc)

    T = log_mel_norm.shape[1]  # time frames, driven by log-mel (== 157 for a 5s/16kHz chunk)
    mfcc_resized = _resize_to_mel(mfcc_norm, target_time=T)
    delta_mfcc_resized = _resize_to_mel(delta_mfcc_norm, target_time=T)

    contrast = librosa.feature.spectral_contrast(y=audio, sr=SAMPLE_RATE, n_bands=6)
    contrast_norm = _normalize(contrast)
    contrast_resized = _resize_to_mel(contrast_norm, target_time=T)

    return np.stack(
        [log_mel_norm, mfcc_resized, delta_mfcc_resized, contrast_resized], axis=-1
    )


def preprocess_audio(audio_bytes: bytes) -> np.ndarray:
    """
    FastAPI entry point. Takes the raw bytes of an uploaded audio file
    (e.g. `await file.read()` from an UploadFile) and returns a batch of
    feature tensors ready to feed straight into the trained model:
        shape -> (n_chunks, 128, 157, 4)
    where n_chunks is however many 5-second windows the recording splits
    into (the final chunk is zero-padded if shorter than 5s, same as
    during training). No augmentation is applied — that's training-only.
    """
    audio = _load_audio(audio_bytes, sr=SAMPLE_RATE)
    total_samples = len(audio)
    if total_samples == 0:
        raise ValueError("Audio file is empty or could not be decoded.")

    chunks = []
    for start in range(0, total_samples, CHUNK_SAMPLES):
        end = start + CHUNK_SAMPLES
        chunk = audio[start:end]
        if len(chunk) < CHUNK_SAMPLES:
            chunk = np.pad(chunk, (0, CHUNK_SAMPLES - len(chunk)))
        chunks.append(chunk)

    specs = np.stack([get_spectrogram(c) for c in chunks], axis=0)
    return specs.astype(np.float32)