#include <absl/log/log.h>
#include <absl/log/check.h>
#include <absl/strings/string_view.h>

int main() {
    LOG(INFO) << "This string should be stripped by dead code elimination";
    CHECK(true);
    return 0;
}
