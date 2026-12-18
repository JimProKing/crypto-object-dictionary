"""손계산 실습지 그림을 sheets/ 로 복사하고 assets/sheets.js 를 만든다.

    python tools/make_sheets.py [객체별 폴더]

원본은 이 레포 바깥의 '객체별/NN_이름/' (guide.md + img/step_N-M.png) 이다.
공정 번호 → 객체 id 를 아래 MAP 에 적는다. 공정 제목은 guide.md 의 '### 공정 N-M. 제목' 에서 읽는다.
"""
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "객체별"

# 실습 모듈 번호 → (폴더, 레포 이름, 공정 → 객체 id)
PAPERS = {
    "01": ("01_hashing_basics", "hashing_basics_study", {"1-1": "bytes", "*": "hash"}),
    "02": ("02_hmac_and_mac", "hmac_and_mac_study", {"*": "mac"}),
    "03": ("03_symmetric_encryption", "symmetric_encryption_study",
           {"3-1": "xor", "3-2": "xor", "3-3": "block-cipher", "3-4": "block-cipher", "3-5": "block-cipher", "*": "cipher-mode"}),
    "04": ("04_asymmetric_encryption", "asymmetric_encryption_study",
           {"4-1": "modular", "4-2": "modular", "4-3": "dh", "4-4": "dh", "4-5": "dh", "4-6": "dh", "*": "rsa"}),
    "05": ("05_password_hashing", "password_hashing_study", {"*": "password-hash"}),
    "06": ("06_authenticated_encryption", "authenticated_encryption_study", {"*": "aead"}),
    "07": ("07_hybrid_encryption", "hybrid_encryption_study", {"*": "hybrid"}),
    "08": ("08_digital_signatures", "digital_signatures_study", {"*": "signature"}),
    "09": ("09_schnorr_zkp", "schnorr_zkp_study", {"*": "schnorr"}),
    "10": ("10_randomness_and_kdf", "randomness_and_kdf_study",
           {"10-1": "randomness", "10-2": "randomness", "10-3": "randomness", "10-4": "randomness", "*": "kdf"}),
    "11": ("11_secret_sharing", "secret_sharing_study", {"*": "secret-sharing"}),
    "12": ("12_tls_and_ratchet", "tls_and_ratchet_study",
           {"12-6": "ratchet", "12-7": "ratchet", "12-8": "ratchet", "*": "tls"}),
    "13": ("13_otp_and_auth", "otp_and_auth_study", {"*": "otp"}),
    "14": ("14_merkle_and_pow", "merkle_and_pow_study", {"14-5": "pow", "14-6": "pow", "*": "merkle"}),
    "15": ("15_side_channel", "side_channel_study", {"*": "side-channel"}),
    "16": ("16_hash_based_signature", "hash_based_signature_study", {"*": "hash-signature"}),
    "17": ("17_homomorphic", "homomorphic_study", {"*": "homomorphic"}),
}

# 실습지 아티팩트 링크 (객체별/00_INDEX.md 의 '실습지')
WORKSHEET = {
    "01": "7PsZTSxo76RTDjxCrsAqSE", "02": "H8Abzva6B45Vit1BWG2baB", "03": "8FjsQuqYf9sL21oX76rrAg",
    "04": "KLGJtvPq1h1UbLsfCrosp4", "05": "RnewtGjAD1Cx9t4yMn6H6t", "06": "THuFKSW1QypyYakDmdEuyN",
    "07": "A9ijRQwEE3mxHHCCVqnQr3", "08": "TLcSTdns1eFgKZkqkVkAVC", "09": "C2rZuQNsij1DrV9vK7NM21",
    "10": "6bxqTYHctC5AhUdK353ck6", "11": "2Gsq1D7J4gWaA1thDfQ8yz", "12": "A6VGqrCA96PiQef6uw2dRM",
    "13": "3vBSiPdRE4tqgCKYjr55T4", "14": "YBcwxwTRtibmVBF4evUgLF", "15": "RgUzGKPwgaXA8CX3rFkUf3",
    "16": "CxEthRW44FCwL5rFrvL2fT", "17": "NLnpc9xhLs5eBjTQaJ7gq3",
}

STEP = re.compile(r"^### 공정 (\d+-\d+)\.\s*(.+?)\s*(?:`\[(.+?)\]`)?\s*$")
H1 = re.compile(r"^# \d+\.\s*(.+?)\s*·")
ONE = re.compile(r"^> (.+)$")


def main():
    out = ROOT / "sheets"
    if out.exists():
        shutil.rmtree(out)
    papers, notes = {}, {}
    for no, (folder, repo, mp) in PAPERS.items():
        src = SRC / folder
        guide = (src / "guide.md").read_text(encoding="utf-8").splitlines()
        title = next(H1.match(l).group(1) for l in guide if H1.match(l))
        one = next(ONE.match(l).group(1) for l in guide if ONE.match(l))
        (out / no).mkdir(parents=True)
        objs = []
        for line in guide:
            m = STEP.match(line)
            if not m:
                continue
            sno, cap, kind = m.groups()
            img = src / "img" / f"step_{sno}.png"
            if not img.exists():
                print("그림 없음:", img)
                continue
            shutil.copy(img, out / no / img.name)
            oid = mp.get(sno, mp["*"])
            notes.setdefault(oid, []).append([f"{no}/{img.name}", f"{sno} {cap}", kind or "", no])
            if oid not in objs:
                objs.append(oid)
        shutil.copy(src / "img" / "cheatsheet.png", out / no / "cheatsheet.png")
        for oid in objs:
            notes[oid].append([f"{no}/cheatsheet.png", f"{no} 커닝 페이퍼", "", no])
        papers[no] = {
            "title": title, "one": one, "objs": objs,
            "sheet": "https://claude.ai/artifact/" + WORKSHEET[no],
            "nb": f"https://colab.research.google.com/github/JimProKing/{repo}/blob/main/practice.ipynb",
            "repo": f"https://github.com/JimProKing/{repo}",
        }
    js = ("/* tools/make_sheets.py 가 만든 파일. 손으로 고치지 않는다.\n"
          "   PAPERS: 손계산 실습 모듈 17개 · SHEETS: 객체 id → [[그림, 제목, 공정 종류, 모듈 번호], ...] */\n"
          "const PAPERS = " + json.dumps(papers, ensure_ascii=False, indent=1) + ";\n"
          "const SHEETS = " + json.dumps(notes, ensure_ascii=False, indent=1) + ";\n")
    (ROOT / "assets" / "sheets.js").write_text(js, encoding="utf-8")
    n = sum(len(v) for v in notes.values())
    print(f"실습 모듈 {len(papers)}개 · 그림 {n}장 · 객체 {len(notes)}개")


if __name__ == "__main__":
    main()
