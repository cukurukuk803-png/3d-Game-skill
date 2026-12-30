"""Offline brief analysis shared by plan, new and the standalone question helper."""
import json
import re
import sys

# A genre name outweighs an incidental action. Count repeated cues only once.
GENRES = {
    "racing": (r"balap(?:an)?|racing|race", r"drifting|drift|sirkuit|adu cepat"),
    "shooter": (r"shooter|fps|tps|shoot em up", r"(?:ber|me|pe)?(?:nembak|tembak)(?:an)?(?:nya)?(?: (?:menembak|tembakan))?|shooting"),
    "puzzle": (r"teka teki|tekateki|puzzles?|sokoban", r"logika|riddle|susun kotak"),
    "platformer": (r"platform(?:er|ing)?|parkour|runner", r"(?:me)?lompat(?:an)?|jump(?:ing)?"),
    "open-world": (r"open ?world|dunia terbuka", r"(?:men)?jelajah(?:i|an)?|eksplorasi|exploration|streaming|kota bebas"),
    "rpg": (r"rpg|role playing|bermain peran(?:an)?", r"quest|dungeon|naik level|bertarung|fantasi|petualangan(?: pedang)?|adventure"),
    "horror": (r"hor{1,2}or", r"hantu|rumah berhantu"),
    "survival": (r"survival|bertahan hidup", r"crafting"),
    "fighting": (r"fighting|duel|1v1", r"tinju|silat"),
    "visual-novel": (r"visual novel|novel visual", r"cerita bercabang"),
    "tower-defense": (r"tower defen[cs]e|pertahanan menara", r"pasang menara"),
    "blank": (r"blank|game kosong|^kosong$", r"game kartu|permainan kartu|card game|solitaire|poker"),
}
STYLES = {"anime-cel": r"anime(?: cel)?|cel shading", "low-poly": r"low ?poly",
          "semi-realistic": r"(?:semi )?reali(?:stis|stic)"}
CAMERAS = {"first": r"first person|orang pertama|fps", "third": r"third person|orang ketiga|tps|kamera belakang|chase",
           "top": r"top ?down|kamera atas|dari atas"}
DEVICE = r"android|ios|mobile|pc|laptop|desktop|web|ponsel"
PHONE = re.compile(r"\b(hp|hape|handphone|smartphone)(?:-?(?:nya|ku|mu))?\b", re.I)
HEALTH = frozenset("""
    nyawa darah health stat stats bar meter regen regenerasi heal healing potion
    damage kurangi kurang berkurang ngurang nambah tambah pulih restore
    isi habis abis sekarat mati sisa tinggal kehilangan turun naik drop penuh
    max maksimal maksimum minimum min full low sedikit dikit kritis diserang
""".split())

ACTORS = frozenset("boss bos player pemain karakter musuh enemy monster hero npc".split())
HARDWARE = frozenset("""
    android ios kentang jadul ram spek spec specs lowend budget panas lemot
    fps hz gb mb giga inci mah baterai batere batre batrei battery chipset
    prosesor processor layar touchscreen lag ngelag ngeframe
""".split())


def resolve_hp(prompt):
    """Resolve each occurrence locally so a phone can also display a health bar."""
    def replacement(match):
        if match[1].casefold() != "hp":
            return "ponsel"
        # Do not borrow cues from another HP mention or another clause.
        left = re.split(r"[.,!?;:]", prompt[max(0, match.start()-60):match.start()])[-1]
        right = re.split(r"[.,!?;:]", prompt[match.end():match.end()+60])[0]
        before = re.findall(r"\w+", PHONE.sub(",", left).split(",")[-1].casefold())[-3:]
        after = re.findall(r"\w+", PHONE.sub(",", right).split(",")[0].casefold())[:3]
        prev, nxt = (before or [""])[-1], (after or [""])[0]
        if prev in {"bar", "max", "min", "regen", "heal", "darah", "sisa"}:
            return "nyawa"
        if prev in {"di", "lewat", "versi", "layar", "perangkat", "pake", "pakai", "target"}:
            return "ponsel"
        if prev in ACTORS or nxt in ACTORS or nxt in {"bar", "regen"}:
            return "nyawa"
        # Hardware terms disambiguate shared cues like "low" and "tinggal".
        context = {re.sub(r"(?:nya|ku|mu)$", "", w) for w in before + after}
        if (HARDWARE.intersection(context) or after[:2] == ["low", "end"]
                or any(re.fullmatch(r"\d+(?:fps|hz|gb|mb|mah)", w) for w in context)):
            return "ponsel"
        if prev.isdecimal() or nxt.isdecimal() or HEALTH.intersection(context):
            return "nyawa"
        # A standalone HP is ambiguous. Prefer the target device.
        return "ponsel"

    return PHONE.sub(replacement, prompt)

CONFLICTS = [
    ("style", r"realistis|realistic", r"pixel|voxel|kartun|low ?poly", "Gaya bentrok. Pilih bentuk stilisasi dengan cahaya realistis atau realistis penuh?"),
    (None, r"santai", r"susah|hardcore|soulslike", "Pilih tingkat kesulitan santai atau menantang?"),
    ("network", r"offline", r"multiplayer online|pvp online|online", "Pilih offline bergantian atau online?"),
    (None, r"hor{1,2}or", r"anak|lucu|imut", "Pilih misteri ringan atau horor menegangkan?"),
    (None, r"tanpa kekerasan", r"tembak\w*|shooter", "Pilih kamera foto atau semprotan air?"),
    (None, r"open ?world|dunia terbuka", r"(?:1|satu) file kecil", "Utamakan pulau kecil atau peta luas?"),
    (None, r"ponsel|mobile|android", r"banyak tombol", "Pilih tiga aksi utama atau kontrol lengkap?"),
    (None, r"cepat jadi", r"super lengkap", "Pilih satu level selesai atau semua fitur?"),
    ("camera", r"first person|orang pertama", r"lihat baju|isometri[kc]|side ?scroll", "Pilih kamera orang pertama atau tampilan luar?"),
]

def pattern(expr):
    return r"\b(?:" + expr + r")\b"


def has(expr, t):
    return re.search(pattern(expr), t) is not None


CUES = [p for pair in GENRES.values() for p in pair if p]
NEGATIVE = re.compile(
    r"\b(?:tanpa|jangan|bukan|tidak|nggak|gak|without|no|not)\s+"
    r"(?:(?:ada|yang|bikin|buat|pakai|pake|mau|game|genre|fitur|unsur|adegan|mode|gaya|a|any)\s+)*"
    + pattern("|".join(CUES + list(STYLES.values()) + list(CAMERAS.values()) + [DEVICE, "online|offline|pixel|voxel|kartun"]))
)


def positive(prompt):
    # Keep punctuation as a boundary until after negation has been resolved.
    t = re.sub(r'["“][^"”]+["”]', " ", resolve_hp(prompt).casefold()).replace("-", " ")
    t = " ".join(t.split())
    return " ".join(re.findall(r"[a-z0-9]+", NEGATIVE.sub(" ", t)))


def matches(mapping, t):
    return [key for key, expr in mapping.items() if has(expr, t)]


def rank(t):
    hits = {}
    for genre, pair in GENRES.items():
        evidence = {}
        for weight, expr in zip((3, 1), pair):
            if expr:
                for m in re.finditer(pattern(expr), t):
                    evidence.setdefault(m.group(), (weight, m.start()))
        if evidence:
            hits[genre] = (sum(w for w, _ in evidence.values()), min(i for _, i in evidence.values()), list(evidence))
    return sorted(hits.items(), key=lambda row: (-row[1][0], row[1][1]))


def analyze(prompt, preset=None, style=None, camera=None, defaults=False, answer=""):
    t = positive(prompt)
    ranked = rank(t)
    reply = positive(answer)
    chosen = rank(reply)
    tied = [k for k, v in ranked if v[0] == ranked[0][1][0]]
    resolved = len(tied) > 1 and len(chosen) == 1 and chosen[0][0] in tied
    primary = preset or (chosen[0][0] if resolved else ranked[0][0] if ranked else "blank")
    reply_styles = matches(STYLES, reply)
    reply_cameras = matches(CAMERAS, reply)
    if not style and len(reply_styles) == 1:
        style = reply_styles[0]
    if not camera and len(reply_cameras) == 1:
        camera = reply_cameras[0]
    secondary = [k for k, _ in ranked if k not in (primary, "blank")]
    questions = []
    styles, cameras = matches(STYLES, t), matches(CAMERAS, t)
    resolved_fields = {
        "style": style,
        "camera": camera,
        "network": has("online", reply) != has("offline", reply),
    }
    conflicts = set()
    for field, a, b, message in CONFLICTS:
        if not resolved_fields.get(field) and has(a, t) and has(b, t):
            questions.append(message)
            conflicts.add(field)
    if not style and len(styles) > 1 and "style" not in conflicts:
        questions.append("Gaya utama yang mana? " + " / ".join(styles))
    if not camera and len(cameras) > 1 and "camera" not in conflicts:
        questions.append("Kamera mana yang dipakai? " + " / ".join(cameras))
    if not preset and not resolved and len(tied) > 1:
        questions.append("Genre utama yang mana? " + " / ".join(tied[:3]))
    if not preset and not ranked:
        questions.append("Aksi utamanya apa? Balapan / bermain peran / memecahkan teka-teki")
        if not style and not styles and not has("pixel|voxel|kartun|noir|cyberpunk|ps1", t):
            questions.append("Gaya visualnya apa? Anime / semi realistis / low poly. Boleh kirim referensi.")
        if not camera and not cameras and "camera" not in conflicts and not has("isometri[kc]|side ?scroll", t):
            questions.append("Kameranya bagaimana? Orang pertama / orang ketiga / atas")
        if not has(DEVICE, t):
            questions.append("Main di mana? HP / PC / keduanya")
    assumed = defaults or has("terserah|pilihkan saja", t) or t == "gas"
    if assumed:
        questions = []
    if preset:
        reason = "Dipilih lewat --preset."
    elif resolved:
        reason = "Dipilih melalui jawaban atas skor seri."
    elif ranked:
        reason = "Kata kunci " + ", ".join(ranked[0][1][2])
        if len(tied) > 1:
            reason += ". Skor seri, rekomendasi mengikuti urutan dalam brief."
    else:
        reason = "Tidak ada kata kunci genre positif."
    return dict(preset=primary, reason=reason, scores={k: v[0] for k, v in ranked},
                secondary=secondary, questions=[q + " / terserah" for q in questions[:3]],
                style=style or next(iter(styles), None), camera=camera or next(iter(cameras), None),
                defaults=assumed)


def check(prompt, limit=3):
    return analyze(prompt)["questions"][:max(0, limit)]


if __name__ == "__main__":
    print(json.dumps(check(" ".join(sys.argv[1:])), ensure_ascii=False))
