# 주보 앞면(bulletin-NNN-1.jpg)의 인원·헌금 표 내용을 흐리게 가립니다. (사용자 요청 2026-12-07)
# 제목줄('○월 ○일 인원', '헌금 내용')은 남기고 그 아래 숫자 칸만 가립니다. 주보 틀(728.5x515.9pt)이 같다는 전제.
# 사용: python3 blind_bulletin.py bulletin-451-1.jpg [...]
import sys
from PIL import Image, ImageFilter, ImageDraw

BOX_PT = (18, 351.5, 237, 470)   # PDF 좌표(pt): 왼쪽 인원 표 + 가운데 헌금 표


def blind(path):
    im = Image.open(path).convert('RGB')
    s = im.size[0] / 728.504
    box = tuple(int(v * s) for v in BOX_PT)
    part = im.crop(box)
    w, h = part.size
    part = part.resize((max(1, w // 14), max(1, h // 14)), Image.BILINEAR).resize((w, h), Image.BILINEAR)
    part = part.filter(ImageFilter.GaussianBlur(10))
    veil = Image.new('RGB', part.size, (246, 245, 241))
    part = Image.blend(part, veil, 0.55)
    im.paste(part, box)
    d = ImageDraw.Draw(im)
    try:
        from PIL import ImageFont
        f = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc', int(9 * s), index=1)
        d.text(((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), '인원·헌금 내역은 홈페이지에 공개하지 않습니다', fill=(110, 116, 120), font=f, anchor='mm')
    except Exception:
        pass
    im.save(path, quality=88, optimize=True, progressive=True)
    print('가림:', path, box)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        blind(p)
