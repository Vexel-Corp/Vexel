# Compiler / Packer Configuration
# Replace with your custom Vexel compiler or voxel packer command
VXL_COMPILER := python3 tools/vxl_builder.py
VXL_FLAGS    := --optimize --format=vxl

# Directories
SRC_DIR   := src
BUILD_DIR := build

# Automatically find all source files (e.g., .vex or .vx) and map them to .vxl outputs
SRCS := $(wildcard $(SRC_DIR)/*.vex $(SRC_DIR)/*.vx)
OBJS := $(patsubst $(SRC_DIR)/%, $(BUILD_DIR)/%.vxl, $(basename $(SRCS)))

# Default target
.PHONY: all clean rebuild

all: $(OBJS)

# Pattern rule to build .vxl files from .vex or .vx sources
$(BUILD_DIR)/%.vxl: $(SRC_DIR)/%.vex | $(BUILD_DIR)
	$(VXL_COMPILER) $(VXL_FLAGS) $< -o $@

$(BUILD_DIR)/%.vxl: $(SRC_DIR)/%.vx | $(BUILD_DIR)
	$(VXL_COMPILER) $(VXL_FLAGS) $< -o $@

# Ensure the build directory exists
$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

# Remove generated .vxl artifacts
clean:
	rm -rf $(BUILD_DIR)

# Force a clean rebuild
rebuild: clean all
