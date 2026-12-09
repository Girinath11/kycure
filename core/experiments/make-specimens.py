# Renders SPECIMEN document images (clearly marked, generic layouts, no emblems or logos)
# and degrades half of them like phone photos. Ground truth goes to specimens/truth.json.
#   python3 experiments/make-specimens.py
import json, random, io, math, os
from PIL import Image, ImageFilter, ImageEnhance
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "specimens")
names = json.load(open(os.path.join(OUT, "names.json")))
R = random.Random(7)
ta_pairs = list(names["ta"].items()); hi_pairs = list(names["hi"].items())
south_m = [k for k in names["ta"] if k not in ("lakshmi","meenakshi","selvi","valli","kavitha","priya","revathi","saranya","divya","gayathri","malathi","chitra","devi","kamala","anitha","deepa","parvathi","shanthi","geetha","thenmozhi","pushpa")]
TA_INITIAL = {"k":"க","m":"ம","p":"ப","r":"ர","s":"ச","v":"வ","a":"அ","n":"ந","t":"த","g":"க","b":"ப","d":"த","e":"எ","i":"இ","j":"ஜ","l":"ல","u":"உ","c":"ச","y":"ய","h":"ஹ","o":"ஒ"}
cap = lambda s: " ".join(w[:1].upper()+w[1:] for w in s.split())
def digits(n): return "".join(str(R.randint(0,9)) for _ in range(n))
def person():
    if R.random() < 0.6:
        g, gt = R.choice(ta_pairs); f = R.choice(south_m)
        fem = g in ("lakshmi","meenakshi","selvi","valli","kavitha","priya","revathi","saranya","divya","gayathri","malathi","chitra","devi","kamala","anitha","deepa","parvathi","shanthi","geetha","thenmozhi","pushpa")
        return {"en": f"{cap(g)} {f[0].upper()}", "local": f"{gt} {TA_INITIAL.get(f[0], '')}", "father": cap(f), "female": fem}
    g, gt = R.choice([p for p in hi_pairs if p[0] not in ("sharma","verma","gupta","singh","yadav","kumar","patel","mishra","pandey","tiwari","devi","prasad","kumari","lal","chand")])
    s = R.choice(["sharma","verma","gupta","singh","yadav","patel","mishra","tiwari"])
    fem = g in ("sunita","anita","priyanka","pooja","neha","kavita","rekha","geeta","seema","asha","usha","lakshmi","jyoti","radha")
    return {"en": f"{cap(g)} {cap(s)}", "local": f"{gt} {names['hi'][s]}", "father": cap(R.choice(names["nm"])) + " " + cap(s), "female": fem}

CARD = "width:860px;height:540px;border:2px solid #9a9a9a;border-radius:18px;padding:28px;box-sizing:border-box;position:relative;background:{bg};font-family:'Noto Sans','Noto Sans Tamil','Noto Sans Devanagari',sans-serif;color:#222"
BANNER = "<div style='font-size:18px;color:#a33;letter-spacing:2px'>SPECIMEN · NOT A REAL DOCUMENT</div>"
PHOTO = "<div style='position:absolute;left:30px;top:120px;width:160px;height:200px;background:#d9d6cf;border-radius:8px'></div>"
def aadhaar(p, dob, yob):
    num = f"{digits(4)} {digits(4)} {digits(4)}"
    born = f"DOB: {dob}" if dob else f"Year of Birth: {yob}"
    g = ("FEMALE / பெண்" if p["female"] else "MALE / ஆண்") if R.random() < 0.6 else ("FEMALE / महिला" if p["female"] else "MALE / पुरुष")
    html = f"<div style=\"{CARD.format(bg='#fbfaf5')}\">{BANNER}<div style='font-size:22px;margin-top:4px'>Government of India</div>{PHOTO}<div style='margin-left:210px;margin-top:40px;font-size:27px;line-height:1.55'><div>{p['local']}</div><div>{p['en']}</div><div>{born}</div><div>{g}</div></div><div style='font-size:38px;text-align:center;margin-top:30px;letter-spacing:4px'>{num}</div><div style='font-size:18px;text-align:center;color:#a33'>Aadhaar · SPECIMEN</div></div>"
    return html, num.replace(" ", "")
def pan(p, dob):
    pn = "".join(R.choice("ABCDEFGHJKLMNPQRSTUVWXYZ") for _ in range(5)) + digits(4) + R.choice("ABCDEFGHJKLMNPQRSTUVWXYZ")
    html = f"<div style=\"{CARD.format(bg='#eef4fb')}\">{BANNER}<div style='font-size:22px'>INCOME TAX DEPARTMENT &nbsp; GOVT. OF INDIA</div><div style='font-size:18px'>Permanent Account Number Card</div><div style='font-size:30px;margin:14px 0 0 210px;letter-spacing:3px'>{pn}</div>{PHOTO}<div style='margin-left:210px;margin-top:10px;font-size:22px;line-height:1.35'><div style='font-size:16px'>नाम / Name</div><div style='font-size:26px'>{p['en'].upper()}</div><div style='font-size:16px;margin-top:6px'>पिता का नाम / Father's Name</div><div style='font-size:26px'>{p['father'].upper()}</div><div style='font-size:16px;margin-top:6px'>जन्म की तारीख / Date of Birth</div><div style='font-size:26px'>{dob}</div></div></div>"
    return html, pn
def bank(p):
    acc = digits(R.choice([11, 12, 14])); ifsc = R.choice(["SBIN","CNRB","IOBA","IDIB","PUNB","UBIN"]) + "0" + digits(6)
    name = R.choice([p["en"].upper(), p["en"]])
    html = f"<div style=\"{CARD.format(bg='#ffffff')}\">{BANNER}<div style='font-size:28px;font-weight:700;margin-top:6px'>SAMPLE BANK OF INDIA</div><div style='font-size:20px'>Savings Account Passbook</div><div style='font-size:24px;line-height:1.7;margin-top:24px'><div>Branch: {R.choice(['Pollachi','Madurai Main','Salem Town','Varanasi','Patna City'])}</div><div>Customer Name: {name}</div><div>A/c No: {acc}</div><div>IFSC: {ifsc}</div><div>CIF No: {digits(11)}</div></div></div>"
    return html, acc
def voter(p, dob):
    ep = "".join(R.choice("ABCDEFGHJKLMNPRSTUVWXYZ") for _ in range(3)) + digits(7)
    g = "Female" if p["female"] else "Male"
    html = f"<div style=\"{CARD.format(bg='#f7f3fb')}\">{BANNER}<div style='font-size:22px'>ELECTION COMMISSION OF INDIA</div><div style='font-size:18px'>Elector Photo Identity Card</div><div style='font-size:28px;margin:10px 0 0 210px;letter-spacing:2px'>{ep}</div>{PHOTO}<div style='margin-left:210px;margin-top:14px;font-size:24px;line-height:1.6'><div>Name : {p['en']}</div><div>Father's Name : {p['father']}</div><div>Sex : {g}</div><div>Date of Birth : {dob}</div></div></div>"
    return html, ep

def degrade(img):
    img = img.convert("RGB")
    w, h = img.size
    canvas = Image.new("RGB", (w + 160, h + 160), (R.randint(90, 160),) * 3)
    canvas.paste(img, (80, 80))
    img = canvas.rotate(R.uniform(-4, 4), resample=Image.BICUBIC, fillcolor=(120, 120, 120))
    img = img.filter(ImageFilter.GaussianBlur(R.uniform(0.4, 1.2)))
    img = ImageEnhance.Brightness(img).enhance(R.uniform(0.75, 1.1))
    img = ImageEnhance.Contrast(img).enhance(R.uniform(0.7, 1.0))
    # uneven light: darker towards one corner
    grad = Image.linear_gradient("L").resize(img.size).rotate(R.choice([0, 90, 180, 270]))
    shade = Image.new("RGB", img.size, (0, 0, 0))
    img = Image.composite(img, Image.blend(img, shade, 0.35), grad)
    buf = io.BytesIO(); img.save(buf, "JPEG", quality=R.randint(55, 80)); buf.seek(0)
    return Image.open(buf).convert("RGB")

truth = []
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={"width": 880, "height": 560})
    n = 0
    for i in range(40):
        p = person()
        d, m, y = R.randint(1, 28), R.randint(1, 12), R.randint(1950, 2004)
        dob = f"{d:02d}/{m:02d}/{y}"; iso = f"{y}-{m:02d}-{d:02d}"
        use_yob = R.random() < 0.2
        for kind in ["aadhaar", "pan", "bank", "voter"]:
            if kind == "aadhaar": html, idn = aadhaar(p, None if use_yob else dob, y)
            elif kind == "pan": html, idn = pan(p, dob)
            elif kind == "bank": html, idn = bank(p)
            else: html, idn = voter(p, dob)
            pg.set_content(f"<html><body style='margin:10px;background:#fff'>{html}</body></html>")
            path = os.path.join(OUT, f"{n:03d}-{kind}.png")
            pg.screenshot(path=path, clip={"x": 0, "y": 0, "width": 880, "height": 560})
            photo = R.random() < 0.5
            if photo:
                degrade(Image.open(path)).save(path.replace(".png", ".jpg"), quality=90); os.remove(path); path = path.replace(".png", ".jpg")
            t = {"file": os.path.basename(path), "type": kind, "photo": photo, "name": p["en"].upper() if kind == "pan" else p["en"], "id": idn, "female": p["female"]}
            if kind == "aadhaar": t.update({"nameLocal": p["local"], **({"yob": y} if use_yob else {"dob": iso})})
            if kind in ("pan", "voter"): t.update({"dob": iso, "father": p["father"].upper() if kind == "pan" else p["father"]})
            truth.append(t); n += 1
    b.close()
json.dump(truth, open(os.path.join(OUT, "truth.json"), "w"), ensure_ascii=False, indent=1)
print(len(truth), "specimens")
