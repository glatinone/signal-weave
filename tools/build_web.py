"""Produce a static hosting folder with the game only, no operator files or accounts."""
from pathlib import Path
import shutil
from build_routes import main as compile_cards
r=Path(__file__).resolve().parents[1]
compile_cards(); p=r/'public'; p.mkdir(exist_ok=True)
shutil.copyfile(r/'index.html',p/'index.html')
shutil.copytree(r/'src',p/'src',dirs_exist_ok=True)
print('Built static game in public/; no network or deploy.')
