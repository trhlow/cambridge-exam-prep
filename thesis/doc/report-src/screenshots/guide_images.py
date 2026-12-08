"""Puts the pictures taken by guide.cjs into the Word guide, in place of word/media/imageN.png (same pixel sizes,
so the frames in the document stay as they are).

    python -I thesis/doc/report-src/screenshots/guide_images.py setup/HuongDan_CaiDat_ChayThu.docx <out-dir>
"""
import os
import sys

import docx

path, folder = sys.argv[1], sys.argv[2]
d = docx.Document(path)
replaced = 0
for part in d.part.package.parts:
    name = os.path.basename(str(part.partname))
    source = os.path.join(folder, name)
    if name.startswith('image') and os.path.exists(source):
        part._blob = open(source, 'rb').read()
        replaced += 1
d.save(path)
print('replaced', replaced)
