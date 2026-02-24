/*
 * Copyright (c) 2025 Google LLC
 *
 * This source code is subject to the terms of the BSD 3-Clause Clear License,
 * which you can find in the LICENSE file, and the Open Binaural Renderer
 * Patent License 1.0, which you can find in the PATENTS file.
 */

#ifndef OBR_COMMON_CONSTANTS_H_
#define OBR_COMMON_CONSTANTS_H_

#include <cmath>
#include <cstddef>
#include <numbers>

namespace obr {

// Defines memory alignment of audio buffers. Note that not only the first
// element of the `data_` buffer is memory aligned but also the address of the
// first elements of the `ChannelView`s.
const size_t kMemoryAlignmentBytes = 64;

// Minimum Ambisonic order currently supported by obr.
static const int kMinSupportedAmbisonicOrder = 1;

// Maximum Ambisonic order currently supported by obr (limited by the
// available SH-HRIRs provided via binaural_filters.h).
static const int kMaxSupportedAmbisonicOrder = 4;

// Default Ambisonic order for binaural rendering of channel-based and
// object-based audio.
static const int kDefaultBinauralFiltersAmbisonicOrder = 3;

// Maximum number of input channels supported by obr.
static const size_t kMaxSupportedNumInputChannels = 128;

// Maximum allowed size of internal buffers.
const size_t kMaxSupportedNumFrames = 16384;

// Number of binaural channels.
static const size_t kNumBinauralChannels = 2;

// Number of mono channels.
static const size_t kNumMonoChannels = 1;

// Number of stereo channels.
static const size_t kNumStereoChannels = 2;

// Negative 120dB in amplitude.
static const float kNegative120dbInAmplitude = 0.000001f;

// Tolerated error margins for floating points.
static const float kEpsilonFloat = 1e-6f;

// Inverse square root of two (equivalent to -3dB audio signal attenuation).
static const float kInverseSqrtTwo = 1.0f / std::sqrt(2.0f);

// Square roots.
static const float kSqrtTwo = std::sqrt(2.0f);

// Pi in radians.
static const float kPi = 3.14159265358979323846f;
// Half pi in radians.
static const float kHalfPi = 1.57079632679489661923f;
// Two pi in radians.
static const float kTwoPi = 6.28318530717958647692f;

// Defines conversion factor from degrees to radians.
static const float kRadiansFromDegrees = 0.017453292519943295769f;

// Defines conversion factor from radians to degrees.
static const float kDegreesFromRadians = 57.2957795130823208767f;

}  // namespace obr

#endif  // OBR_COMMON_CONSTANTS_H_
