cmake_minimum_required(VERSION 3.16)
project(ObrWasmBuilder)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -O3 -msimd128 -flto -DABSL_MIN_LOG_LEVEL=100")
set(CMAKE_EXE_LINKER_FLAGS "${CMAKE_EXE_LINKER_FLAGS} -sWASM=1 -sMODULARIZE=1 -sEXPORT_ES6=1 -sUSE_PTHREADS=0 -sALLOW_MEMORY_GROWTH=1")

include(FetchContent)

# Abseil
FetchContent_Declare(
  absl
  GIT_REPOSITORY https://github.com/abseil/abseil-cpp.git
  GIT_TAG        20240116.0
)
set(ABSL_PROPAGATE_CXX_STD ON)
set(ABSL_BUILD_TESTING OFF)
set(ABSL_USE_GOOGLETEST_HEAD OFF)
set(ABSL_ENABLE_INSTALL OFF)

# Eigen
FetchContent_Declare(
  eigen
  GIT_REPOSITORY https://gitlab.com/libeigen/eigen.git
  GIT_TAG        3.4.0
)

# OBR
FetchContent_Declare(
  obr
  GIT_REPOSITORY https://github.com/google/obr.git
)

# PFFFT
FetchContent_Declare(
  pffft
  GIT_REPOSITORY https://bitbucket.org/jpommier/pffft.git
)

FetchContent_MakeAvailable(absl eigen obr pffft)

# Patch OBR to fix C++20 std::numbers issue in C++17 builds
message(STATUS "Patching OBR constants.h...")
configure_file(
    "${CMAKE_CURRENT_SOURCE_DIR}/src/patches/constants.h"
    "${obr_SOURCE_DIR}/obr/common/constants.h"
    COPYONLY
)

# Add PFFFT library manually since it doesn't have a CMakeLists.txt
add_library(pffft_lib STATIC 
    "${pffft_SOURCE_DIR}/pffft.c"
)
target_include_directories(pffft_lib PUBLIC "${pffft_SOURCE_DIR}")

# Find OBR sources
file(GLOB_RECURSE OBR_SOURCES 
    "${obr_SOURCE_DIR}/obr/*.cc" 
    "${obr_SOURCE_DIR}/obr/*.h"
)

# Filter out test and cli files
set(OBR_FILTERED_SOURCES "")
foreach(src ${OBR_SOURCES})
    if(NOT src MATCHES "/benchmark/" 
       AND NOT src MATCHES "/tests/"
       AND NOT src MATCHES "_test\\.cc$"
       AND NOT src MATCHES "_test\\.h$"
       AND NOT src MATCHES "benchmark\\.cc$"
       AND NOT src MATCHES "benchmark\\.h$"
       AND NOT src MATCHES "/cli/"
       AND NOT src MATCHES "test_util")
        list(APPEND OBR_FILTERED_SOURCES ${src})
    endif()
endforeach()

add_library(obr_lib STATIC ${OBR_FILTERED_SOURCES})

target_include_directories(obr_lib PUBLIC 
    "${obr_SOURCE_DIR}"
    "${absl_SOURCE_DIR}"
    "${eigen_SOURCE_DIR}"
    "${pffft_SOURCE_DIR}"
)

target_link_libraries(obr_lib PUBLIC 
    absl::core_headers 
    absl::flat_hash_map 
    absl::status 
    absl::strings
    absl::log
    absl::die_if_null
    absl::log_internal_check_op
    eigen
    pffft_lib
)

add_executable(obr_wasm src/obr_wrapper.cpp)
target_link_libraries(obr_wasm PRIVATE obr_lib absl::strings absl::log eigen)
set_target_properties(obr_wasm PROPERTIES OUTPUT_NAME "obr" SUFFIX ".js")
target_link_options(obr_wasm PRIVATE 
    "SHELL:-s EXPORTED_FUNCTIONS=['_obr_init','_obr_process','_malloc','_free']"
    "SHELL:-s EXPORTED_RUNTIME_METHODS=['ccall','cwrap','HEAPF32']"
    "-g"
)
