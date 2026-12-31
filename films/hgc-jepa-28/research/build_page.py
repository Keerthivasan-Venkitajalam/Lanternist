# Builds the project's own live page. Skips a Windows system query that hangs on this computer.
import platform
def _no(*a, **k): raise OSError("skipped")
platform._wmi_query = _no
import sys; sys.path.insert(0, ".")
from hgcjepa import cli
sys.exit(cli.main(sys.argv[1:]))
