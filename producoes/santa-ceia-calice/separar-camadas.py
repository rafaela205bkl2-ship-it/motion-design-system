# Separa a imagem de referência em camadas (figura, cabeça, mão, fundo reconstruído).
# Uso: python3 separar-camadas.py jesus-referencia.jpg mascara.png pasta-saida
# A máscara vem do rembg (modelo isnet-general-use); coordenadas em px da imagem 1357x736.
import sys, cv2, numpy as np
src, maskp, out = sys.argv[1], sys.argv[2], sys.argv[3]
im = cv2.imread(src); m = cv2.imread(maskp, 0).astype(np.float32)/255
H, W = m.shape
yy, xx = np.mgrid[0:H, 0:W]
# remove discípulos ao fundo (à esquerda do corpo), mantendo mão e cálice
keep = (xx >= 690) | ((yy >= 540) & (xx >= 380)) | ((xx >= 365) & (xx <= 515) & (yy >= 370))
keepf = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 6)
m = m * keepf
# cálice: o modelo o perde em parte; força uma elipse sobre ele
m[((xx - 472) / 42) ** 2 + ((yy - 442) / 48) ** 2 <= 1] = 1
m = np.clip((m - 0.15) / 0.7, 0, 1)
m = cv2.GaussianBlur(m, (0, 0), 1.2)
def rgba(alpha):
    a = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    rgb = im.copy(); rgb[a == 0] = 0
    return np.dstack([rgb, a])
cv2.imwrite(f"{out}/jesus-figura.png", rgba(m))
# cabeça (para aceno) e mão+cálice (para erguer), com bordas suaves
def soft(cond, r=10):
    a = cond.astype(np.float32); return cv2.GaussianBlur(a, (0, 0), r)
head = soft((yy < 395) & (xx > 690) & (xx < 1030)) * m
hand = soft((xx >= 360) & (xx <= 525) & (yy >= 370) & (yy <= 640), 8) * m
cv2.imwrite(f"{out}/jesus-cabeca.png", rgba(head))
cv2.imwrite(f"{out}/jesus-mao.png", rgba(hand))
# fundo sem a figura (inpaint na área dilatada)
# só reconstrói o fundo nas bordas naturais da figura; no corte artificial
# (onde o discípulo encosta no braço) o fundo fica igual ao original
art = cv2.dilate((~keep).astype(np.uint8), np.ones((41, 41), np.uint8)) > 0
hole = cv2.dilate((m > 0.05).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0
hole = ((hole & ~art).astype(np.uint8)) * 255
bg = cv2.inpaint(im, hole, 9, cv2.INPAINT_TELEA)
cv2.imwrite(f"{out}/jesus-fundo.jpg", bg, [cv2.IMWRITE_JPEG_QUALITY, 92])
comp = (bg * (1 - m[..., None]) + im * m[..., None]).astype(np.uint8)
cv2.imwrite(f"{out}/../check.jpg", np.hstack([bg, (im * m[..., None]).astype(np.uint8), comp]))
