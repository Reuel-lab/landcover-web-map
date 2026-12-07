"""Copy fresh map layers from the analysis repository into data/.

Usage:
    python scripts/update_layers.py ../landcover-change-detection

Run the analysis first (python scripts/run_analysis.py in that repository).
"""

import shutil
import sys
from pathlib import Path

if len(sys.argv) != 2:
    sys.exit(__doc__)

source = Path(sys.argv[1]) / "web_export"
target = Path(__file__).resolve().parents[1] / "data"
if not source.is_dir():
    sys.exit(f"No web_export folder in {source.parent}; run its analysis first.")

target.mkdir(exist_ok=True)
for item in source.iterdir():
    shutil.copy2(item, target / item.name)
    print(f"copied {item.name}")
