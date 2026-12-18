/* 그룹: 난수와 키 — 난수 · 키 파생 · 비밀 분산 */

LAB.add({
  id: "randomness", g: "key", name: "난수", en: "random · secrets · os.urandom",
  one: "모든 키의 원재료. 고르게 보이는 것과 맞힐 수 없는 것은 다르다.",
  needs: [],
  mods: [
    {
      id: "lcg", t: "흔한 난수 생성기는 식 하나를 되풀이할 뿐이다",
      key: "다음 수 = (5 × 지금 수 + 3) mod 17. 출력은 ==제멋대로 보이지만== 전부 식으로 정해진다.",
      ex: `
시드 7
(5×7  + 3) mod 17 = 38 mod 17 =  4
(5×4  + 3) mod 17 = 23 mod 17 =  6
(5×6  + 3) mod 17 = 33 mod 17 = 16
(5×16 + 3) mod 17 = 83 mod 17 = 15

출력  4, 6, 16, 15   # 규칙이 안 보인다`,
      code: [
        [String.raw`def lcg(x):
    return (5 * x + 3) % 17`, "선형 합동 생성기. 다음 수 = (5x + 3) mod 17"],
        [String.raw`x, outs = 7, []`, "튜플 풀기: `x = 7`, `outs = []`. 시드는 7"],
        [String.raw`for _ in range(4):
    x = lcg(x)
    outs.append(x)`, "방금 출력을 다시 넣어 네 번 돌린다"],
        [String.raw`outs`, "→ `[4, 6, 16, 15]`"],
      ],
      trap: "통계적으로 고르게 퍼진다고 예측할 수 없는 것은 아니다.",
    },
    {
      id: "predict", t: "출력 하나를 보면 그 뒤가 전부 정해진다",
      key: "이 생성기는 ==출력이 곧 내부 상태==다. 공격자가 15 하나만 봐도 다음은 10이다.",
      ex: `
공격자가 본 것    15
다음 예측         (5×15 + 3) mod 17 = 78 mod 17 = 10
그다음            (5×10 + 3) mod 17 = 53 mod 17 =  2
그다음            (5×2  + 3) mod 17 = 13         # 끝없이 이어진다`,
      code: [
        [String.raw`seen = outs[-1]`, "`outs[-1]` 은 마지막 원소. → `15`"],
        [String.raw`lcg(seen)`, "→ `10`  다섯 번째 출력을 미리 안다"],
        [String.raw`future = []
for _ in range(3):
    seen = lcg(seen)
    future.append(seen)`, "그 뒤 세 개도 계산"],
        [String.raw`future`, "→ `[10, 2, 13]`"],
      ],
      trap: "이 수로 세션 토큰을 만들면 공격자는 다음 사람의 토큰을 미리 안다.",
    },
    {
      id: "recover", t: "출력 세 개면 식의 상수까지 복구된다",
      key: "곱하는 수와 더하는 수를 몰라도 된다. 연속 출력 세 개로 ==생성기 전체를 복제==한다.",
      ex: `
출력 4, 6, 16  (모두 mod 17)
곱하는 수 = (16 − 6) ÷ (6 − 4) = 10 × 2의 역수
          = 10 × 9 = 90 mod 17 = 5
더하는 수 = 6 − 5 × 4 = −14 mod 17 = 3     # 음수면 17을 더한다`,
      code: [
        [String.raw`o1, o2, o3 = 4, 6, 16`, "본 출력 세 개"],
        [String.raw`pow(o2 - o1, -1, 17)`, "`pow(b, -1, m)` 은 역수. 2의 역수 → `9`"],
        [String.raw`a = (o3 - o2) * pow(o2 - o1, -1, 17) % 17`, "나눗셈 = 역수 곱하기. → `5`"],
        [String.raw`c = (o2 - a * o1) % 17`, "`%` 는 음수도 0~16 으로 돌려 준다. → `3`"],
        [String.raw`assert (a, c) == (5, 3)`, "식 (5x + 3) mod 17 을 되찾았다"],
      ],
      trap: "상수를 비밀로 해도 소용없다. 출력이 상수를 드러낸다.",
    },
    {
      id: "mersenne", t: "random 은 시드가 같으면 똑같이 다시 나온다",
      key: "파이썬 `random` 은 메르센 트위스터다. 시뮬레이션용이라 ==재현이 장점==이고, 출력 624개면 내부 상태가 드러난다.",
      ex: `
Random(42) → 0.6394…, 0.0250…, 0.2750…
Random(42) → 0.6394…, 0.0250…, 0.2750…   # 몇 번을 돌려도 같다
내부 상태  = 32비트 수 624개              # 출력 624개로 역산된다`,
      code: [
        [String.raw`import random`, "일반 난수(표준 라이브러리). 게임 · 시뮬레이션용"],
        [String.raw`r1, r2 = random.Random(42), random.Random(42)`, "같은 시드로 생성기 두 개"],
        [String.raw`[r1.random() for _ in range(3)]`, "→ `[0.639…, 0.025…, 0.275…]`"],
        [String.raw`[r2.random() for _ in range(3)]`, "→ 위와 똑같은 세 수"],
        [String.raw`len(random.getstate()[1])`, "→ `625`  상태 = 624개 수 + 현재 위치"],
      ],
      trap: "`random.seed()` 를 안 불러도 안전해지지 않는다. 출력만 모으면 상태가 풀린다.",
    },
    {
      id: "narrow-seed", t: "시드 후보가 24개면 24번 넣어 보면 끝이다",
      key: "생성기가 좋아도 ==시드가 좁으면== 전부 시도할 수 있다. 후보 수가 곧 안전도다.",
      ex: `
시드 = 지금 몇 시(0~23)   →  후보 24개      ≈ 4.6비트
시드 = 6자리 숫자          →  후보 10^6개    ≈ 20비트
시드 = 256비트 난수        →  후보 2^256개   # 다 넣어 볼 수 없다`,
      code: [
        [String.raw`token = random.Random(14).getrandbits(64)`, "서버가 '14시'를 시드로 64비트 토큰 발급"],
        [String.raw`[h for h in range(24)
 if random.Random(h).getrandbits(64) == token]`, "0~23시를 전부 넣어 본다. → `[14]`"],
        [String.raw`import math`, ""],
        [String.raw`math.log2(24), math.log2(10**6)`, "→ `(4.58…, 19.93…)`  비트로 본 시드 크기"],
      ],
      trap: "64비트 토큰이라도 시드가 24가지면 토큰도 24가지뿐이다.",
    },
    {
      id: "time-seed", t: "현재 시각을 시드로 쓰면 다음 토큰이 예측된다",
      key: "초 단위 시각은 최근 1시간만 해도 후보 3600개다. 공격자는 ==자기 토큰으로 시드를 찾고== 다음 토큰을 뽑는다.",
      ex: `
서버 시드 = 1734500000 (지금 시각, 초)
공격자: 내 토큰 받기 → 피해자 토큰 발급
  시드 후보 now−3600 … now  3601개 시도
  내 토큰이 재현되는 시드 = 1734500000
  같은 생성기의 다음 출력 = 피해자 토큰       # 비밀번호 재설정 탈취`,
      code: [
        [String.raw`import time
now = int(time.time())`, "지금 시각(초). 서버가 이것을 시드로 썼다"],
        [String.raw`server = random.Random(now)
mine = server.getrandbits(64)
victim = server.getrandbits(64)`, "공격자 토큰 다음에 피해자 토큰 발급"],
        [String.raw`for seed in range(now - 3600, now + 1):
    g = random.Random(seed)
    if g.getrandbits(64) == mine:
        guess = g.getrandbits(64)
        break`, "최근 1시간의 시드를 전부 시도. 내 토큰이 나오면 다음 값을 뽑는다"],
        [String.raw`guess == victim`, "→ `True`  피해자 토큰을 맞혔다"],
      ],
      trap: "시각에 프로세스 번호를 더해도 후보가 조금 늘 뿐이다. 시드를 고르는 일 자체를 OS 에 맡긴다.",
    },
    {
      id: "csprng", t: "암호용 난수는 secrets · os.urandom 에서 받는다",
      key: "OS 가 모은 엔트로피로 돌리는 CSPRNG 다. ==시드를 넣을 수도, 재현할 수도 없고== 지난 출력으로 다음을 못 맞힌다.",
      ex: `
            random              secrets / os.urandom
용도        게임 · 시뮬레이션    키 · 논스 · 토큰 · 솔트
시드        넣을 수 있다         없다
재현        된다                 안 된다
다음 예측   출력 624개면 된다    안 된다`,
      code: [
        [String.raw`import os, secrets`, ""],
        [String.raw`os.urandom(16)`, "OS 난수 그대로. → 매번 다른 16바이트"],
        [String.raw`secrets.token_bytes(32)`, "→ 매번 다른 32바이트 = 256비트 키"],
        [String.raw`secrets.token_urlsafe(16)`, "16바이트를 URL 에 넣을 글자로. → 매번 다른 22글자"],
        [String.raw`secrets.randbelow(10**6)`, "0 ~ 999999 중 하나. 6자리 인증번호"],
        [String.raw`random.SystemRandom().random()`, "`random` 모양 그대로 OS 난수를 쓰는 길"],
      ],
      trap: "`secrets` 에는 `seed()` 가 없다. 테스트에서 재현이 필요하면 키를 고정값으로 직접 넣는다.",
    },
  ],
});

LAB.add({
  id: "kdf", g: "key", name: "키 파생", en: "HKDF · HKDFExpand",
  one: "비밀 하나에서 용도별 키를 여러 개 뽑는 키 공장. 추출 → 확장.",
  needs: ["mac"],
  mods: [
    {
      id: "extract", t: "추출: 고르지 않은 비밀을 고른 키로 바꾼다",
      key: "DH 결과는 바이트 값이 고르게 퍼져 있지 않다. 솔트를 키로 ==HMAC 한 번==을 돌려 고른 중간 키 PRK 를 만든다.",
      ex: `
DH 공유 비밀 S = 2     # 1~22 중 하나. 256가지에 고르지 않다
PRK = TH8(솔트 99, 비밀 02)
  블록 99 → 70,  블록 02 → F2,  길이 02 → E7
PRK = E7`,
      code: [
        [String.raw`import hashlib, hmac`, ""],
        [String.raw`ikm = bytes([0x0b] * 22)`, "고르지 않은 비밀(예: DH 결과). 22바이트"],
        [String.raw`salt = bytes(range(13))`, "`00 01 … 0c`  13바이트 솔트"],
        [String.raw`prk = hmac.new(salt, ikm, hashlib.sha256).digest()`, "솔트가 HMAC 의 키. 22바이트 → 32바이트"],
        [String.raw`prk.hex()`, "→ `'077709362c2e32df…'`  RFC 5869 시험 1 과 같다"],
      ],
      trap: "키 교환 결과를 그대로 AES 키로 쓰지 않는다. 반드시 KDF 를 한 번 거친다.",
    },
    {
      id: "expand", t: "확장: 용도 라벨을 붙여 원하는 길이만큼 뽑는다",
      key: "T(i) = HMAC(PRK, T(i−1) ‖ info ‖ i). 블록을 ==이어 붙여 필요한 만큼== 자른다. info 가 용도 라벨이다.",
      ex: `
암호화 키 = TH8(PRK E7, 라벨 'E'=45)  →  B8
인증 키   = TH8(PRK E7, 라벨 'M'=4D)  →  C3

실제:  T1 = HMAC(PRK, info‖01)          32바이트
       T2 = HMAC(PRK, T1‖info‖02)       32바이트
       OKM = (T1‖T2)[:42]               # 64 → 42바이트`,
      code: [
        [String.raw`info = bytes(range(0xf0, 0xfa))`, "`f0 … f9`  10바이트 라벨"],
        [String.raw`okm, t, i = b"", b"", 1`, "결과, 직전 블록, 블록 번호"],
        [String.raw`while len(okm) < 42:
    t = hmac.new(prk, t + info + bytes([i]),
                 hashlib.sha256).digest()
    okm += t
    i += 1`, "블록 하나 32바이트씩 두 번 돈다"],
        [String.raw`okm = okm[:42]`, "64바이트 → 42바이트로 자른다"],
        [String.raw`okm.hex()`, "→ `'3cb25f25faacd57a…'`  RFC 5869 시험 1 의 OKM"],
      ],
      trap: "라벨 없이 PRK 하나를 여러 곳에 쓰면 키 분리가 안 된다.",
    },
    {
      id: "hkdf-lib", t: "cryptography 의 HKDF 한 줄이 추출 + 확장이다",
      key: "`HKDF(algorithm, length, salt, info).derive(비밀)`. 직접 짠 두 단계와 ==같은 바이트==가 나온다.",
      ex: `
HKDF(SHA256, 42, salt, info).derive(ikm)
  = 확장(추출(salt, ikm), info, 42)
  → 3c b2 5f 25 …  (42바이트)    # 손으로 짠 것과 같다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF`, ""],
        [String.raw`h = HKDF(algorithm=hashes.SHA256(), length=42,
         salt=salt, info=info)`, "설정만 담은 객체"],
        [String.raw`h.derive(ikm) == okm`, "→ `True`  22바이트 → 42바이트"],
        [String.raw`from cryptography.exceptions import AlreadyFinalized
try:
    h.derive(ikm)
except AlreadyFinalized:
    once = True`, "같은 객체로 두 번 부르면 `AlreadyFinalized`. 키마다 새로 만든다"],
      ],
      trap: "`length` 는 바이트 수다. AES-256 키면 32, 비트 수 256 을 넣으면 256바이트가 나온다.",
    },
    {
      id: "separation", t: "라벨만 바꿔도 전혀 다른 키가 나온다",
      key: "같은 비밀이라도 info 가 다르면 서로 무관한 키다. 한 키가 새도 ==다른 키와 PRK 는 안전==하다.",
      ex: `
같은 PRK E7
  'E' → 암호화 키 B8 = 1011 1000
  'M' → 인증 키   C3 = 1100 0011    # 8비트 중 6비트가 다르다
B8 을 알아도 C3 은 못 구한다       # 해시는 거꾸로 못 간다
양쪽이 같은 PRK · 같은 라벨 → 같은 키`,
      code: [
        [String.raw`def derive(label):
    return HKDF(algorithm=hashes.SHA256(), length=32,
                salt=salt, info=label).derive(ikm)`, "라벨 하나 → 32바이트 키 하나"],
        [String.raw`enc_key, mac_key = derive(b"enc"), derive(b"mac")`, "용도별 키 두 개"],
        [String.raw`x = int.from_bytes(enc_key, "big") ^ int.from_bytes(mac_key, "big")`, "두 키를 정수로 바꿔 XOR. 다른 비트만 1"],
        [String.raw`bin(x).count("1")`, "→ `143`  256비트 중 다른 비트 수. 절반쯤"],
        [String.raw`derive(b"enc") == enc_key`, "→ `True`  상대도 같은 입력이면 같은 키"],
      ],
      trap: "키 하나를 암호화와 MAC 에 함께 쓰면 한쪽의 약점이 다른 쪽으로 번진다.",
    },
    {
      id: "expand-only", t: "이미 고른 키라면 확장만 한다",
      key: "PRK 가 이미 균일하면 추출을 건너뛰고 `HKDFExpand` 만 쓴다. TLS 1.3 의 ==키 일정==이 이것을 줄줄이 부른다.",
      ex: `
TLS 1.3 키 일정 (축소)
  핸드셰이크 비밀 ─┬─ 확장 'c hs traffic' → 클라이언트 키
                   └─ 확장 's hs traffic' → 서버 키
비밀 하나, 라벨 여러 개                     # 추출은 처음 한 번`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.kdf.hkdf import HKDFExpand`, ""],
        [String.raw`e = HKDFExpand(algorithm=hashes.SHA256(), length=42, info=info)`, "솔트 칸이 없다. 입력이 곧 PRK"],
        [String.raw`e.derive(prk) == okm`, "→ `True`  32바이트 PRK → 42바이트"],
        [String.raw`HKDFExpand(algorithm=hashes.SHA256(), length=16,
           info=b"c hs traffic").derive(prk).hex()`, "→ `'fbc3dc4ce674dbcc…'`  라벨마다 다른 16바이트 키"],
      ],
      trap: "비밀번호나 DH 결과처럼 고르지 않은 값에 `HKDFExpand` 만 쓰면 추출이 빠진다.",
    },
    {
      id: "salt", t: "솔트가 없으면 0 32바이트를 쓴다",
      key: "`salt=None` 은 해시 길이만큼의 `00` 과 같다. 솔트를 넣으면 ==같은 비밀에서도 다른 키==가 나온다.",
      ex: `
salt = None          → HMAC 키 = 00 00 … 00 (32바이트)
salt = 00 × 32       → 위와 같은 결과
salt = "session-42"  → 다른 결과           # 세션마다 다른 키`,
      code: [
        [String.raw`def k(s):
    return HKDF(algorithm=hashes.SHA256(), length=32,
                salt=s, info=b"").derive(ikm)`, "솔트만 바꿔 보는 함수"],
        [String.raw`k(None) == k(bytes(32))`, "→ `True`  `bytes(32)` 는 `00` 32개"],
        [String.raw`k(None) == k(b"session-42")`, "→ `False`"],
      ],
      trap: "솔트는 비밀이 아니다. 비밀이 약하면 솔트로 메울 수 없다.",
    },
    {
      id: "password", t: "비밀번호에는 HKDF 대신 일부러 느린 KDF 를 쓴다",
      key: "HKDF 는 ==이미 강한 비밀==용이라 빠르다. 사람이 고른 비밀번호는 scrypt · Argon2 처럼 느린 함수로 키를 만든다.",
      ex: `
입력            함수        한 번 시도
DH 결과 32바이트  HKDF      수십 마이크로초  # 추측할 수 없으니 빨라도 된다
"hunter2"       scrypt     수십 밀리초     # 사전 공격을 수백 배 이상 늦춘다`,
      code: [
        [String.raw`import time
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt`, ""],
        [String.raw`t0 = time.perf_counter()
k(b"x")
t1 = time.perf_counter()
Scrypt(salt=salt, length=32, n=2**14, r=8, p=1).derive(b"hunter2")
t2 = time.perf_counter()`, "같은 32바이트 키를 두 방식으로 만든다"],
        [String.raw`(t2 - t1) / (t1 - t0)`, "→ 매번 다른 값. 여기서는 800~1300배쯤 느렸다"],
      ],
      trap: "`HKDF(비밀번호)` 는 한 번 시도가 너무 싸서 사전 공격을 못 막는다.",
    },
  ],
});

LAB.add({
  id: "secret-sharing", g: "key", name: "비밀 분산", en: "Shamir Secret Sharing",
  one: "비밀을 n조각으로 나눠 k조각이 모여야만 열리게 한다.",
  needs: ["modular"],
  mods: [
    {
      id: "xor-split", t: "XOR 로 둘로 쪼개면 둘 다 있어야 열린다",
      key: "조각 1 = 무작위, 조각 2 = 비밀 ⊕ 조각 1. 각 조각은 ==혼자서는 완전히 무작위==다.",
      ex: `
비밀   4B
조각1  A7          # 무작위로 고른 값
조각2  4B ⊕ A7 = EC
합치기 A7 ⊕ EC = 4B   # 하나만 잃어도 비밀도 사라진다`,
      code: [
        [String.raw`hex(0x4B ^ 0xA7)`, "→ `'0xec'`  조각 2"],
        [String.raw`import secrets`, ""],
        [String.raw`secret = secrets.token_bytes(16)
s1 = secrets.token_bytes(16)`, "16바이트 비밀과 무작위 조각 1"],
        [String.raw`s2 = bytes(a ^ b for a, b in zip(secret, s1))`, "바이트끼리 짝지어 XOR. 16바이트"],
        [String.raw`bytes(a ^ b for a, b in zip(s1, s2)) == secret`, "→ `True`"],
      ],
      trap: "XOR 분할은 n명 전원이 필요하다. '셋 중 아무나 둘'은 만들 수 없다.",
    },
    {
      id: "line", t: "비밀을 직선의 y절편에 숨긴다",
      key: "f(x) = 비밀 + 기울기·x (mod 11). 기울기는 무작위다. ==점 (x, f(x)) 하나가 조각 하나==다.",
      ex: `
비밀 7, 기울기 3     f(x) = 7 + 3x  (mod 11)
f(1) =  10
f(2) = 13 mod 11 = 2
f(3) = 16 mod 11 = 5
조각  (1,10)  (2,2)  (3,5)   # 세 사람에게 하나씩`,
      code: [
        [String.raw`P = 11`, "모든 계산은 mod 11"],
        [String.raw`def f(x):
    return (7 + 3 * x) % P`, "비밀 7 이 상수항, 3 은 무작위 기울기"],
        [String.raw`shares = [(x, f(x)) for x in (1, 2, 3)]`, "컴프리헨션: x 마다 (x, f(x)) 쌍"],
        [String.raw`shares`, "→ `[(1, 10), (2, 2), (3, 5)]`"],
      ],
      trap: "조각 번호 x = 0 은 쓰지 않는다. f(0) 이 곧 비밀이다.",
    },
    {
      id: "two-points", t: "점 두 개면 직선이, 곧 비밀이 나온다",
      key: "두 조각으로 기울기를 구하고 x = 0 까지 거슬러 간다. 나눗셈은 ==역수 곱하기==다.",
      ex: `
조각 (1,10), (3,5)   (모두 mod 11)
기울기 = (5 − 10) ÷ (3 − 1) = 6 × 2의 역수
       = 6 × 6 = 36 mod 11 = 3
비밀   = 10 − 3 × 1 = 7`,
      code: [
        [String.raw`(x1, y1), (x2, y2) = shares[0], shares[2]`, "튜플 풀기로 조각 두 개를 꺼낸다"],
        [String.raw`pow(x2 - x1, -1, P)`, "2의 역수 mod 11. → `6`"],
        [String.raw`slope = (y2 - y1) * pow(x2 - x1, -1, P) % P`, "→ `3`  `(5 - 10) % 11` 은 6"],
        [String.raw`(y1 - slope * x1) % P`, "→ `7`  비밀"],
      ],
      trap: "보통 나눗셈 `/` 를 쓰면 소수점이 나온다. mod 에서는 `pow(b, -1, P)` 를 곱한다.",
    },
    {
      id: "one-share", t: "조각 하나로는 비밀 후보가 하나도 안 줄어든다",
      key: "(1, 10) 만 가지면 비밀이 무엇이든 맞는 기울기가 딱 하나 있다. ==계산 능력이 무한해도== 알 수 없다.",
      ex: `
조각 (1,10) 하나.  기울기 = (10 − 비밀) mod 11
비밀 후보   0   1   2   3   4  …  10
맞는 기울기 10   9   8   7   6  …   0
                     # 모든 후보가 똑같이 그럴듯하다`,
      code: [
        [String.raw`[(s, (10 - s) % P) for s in range(5)]`, "→ `[(0, 10), (1, 9), (2, 8), (3, 7), (4, 6)]`"],
        [String.raw`len({(10 - s) % P for s in range(P)})`, "`{...}` 는 집합(중복 제거). → `11`  후보 11개 모두 가능"],
      ],
      trap: "'조각 하나로 비밀의 일부를 안다'는 없다. 정보 이론적으로 0비트다.",
    },
    {
      id: "parabola", t: "포물선이면 세 조각이 있어야 열린다",
      key: "문턱 t 에는 ==t − 1차 다항식==을 쓴다. 2차식은 점 세 개로 정해지니 조각 두 개로는 부족하다.",
      ex: `
f(x) = 7 + 2x + 4x²  (mod 11)    # 2, 4 는 무작위
x       1    2    3    4
식값   13   27   49   79
mod 11  2    5    5    2
조각 (1,2) (2,5) (3,5) (4,2)     # 넷 중 셋이면 열린다`,
      code: [
        [String.raw`def g(x):
    return (7 + 2 * x + 4 * x * x) % P`, "비밀 7, 무작위 계수 2와 4"],
        [String.raw`[g(x) for x in (1, 2, 3, 4)]`, "→ `[2, 5, 5, 2]`"],
      ],
      trap: "5명 중 3명이 열게 하려면 차수는 3이 아니라 2다.",
    },
    {
      id: "lagrange", t: "라그랑주 보간: 조각마다 정해진 계수를 곱해 더한다",
      key: "f(0) = Σ yᵢ × λᵢ. 계수 λᵢ 는 ==x 값들만으로== 정해진다. 다항식 전체를 구할 필요가 없다.",
      ex: `
조각 x = 1, 2, 3   (모두 mod 11)
λ₁ = (0−2)(0−3) ÷ (1−2)(1−3) = 6 ÷ 2 = 3
λ₂ = 8,  λ₃ = 1                  # 같은 방법
f(0) = 2×3 + 5×8 + 5×1 = 51 mod 11 = 7`,
      code: [
        [String.raw`def at_zero(pts, p):
    total = 0
    for xi, yi in pts:
        num = den = 1
        for xj, _ in pts:
            if xj != xi:
                num = num * -xj % p
                den = den * (xi - xj) % p
        total += yi * num * pow(den, -1, p)
    return total % p`, "λᵢ = Π(0 − xⱼ) ÷ Π(xᵢ − xⱼ). 그것을 yᵢ 에 곱해 더한다"],
        [String.raw`at_zero([(1, 2), (2, 5), (3, 5)], P)`, "→ `7`"],
        [String.raw`at_zero([(2, 5), (3, 5), (4, 2)], P)`, "→ `7`  어느 세 조각이든 같다"],
        [String.raw`at_zero([(1, 2), (2, 5)], P)`, "→ `10`  두 조각이면 엉뚱한 값"],
      ],
      trap: "조각이 모자라도 계산은 에러 없이 값을 낸다. 틀린 값인지 스스로 알 수 없다.",
    },
    {
      id: "real", t: "실제로는 큰 소수 위에서 3-of-5 로 나눈다",
      key: "소수만 비밀보다 크게 바꾸면 같은 코드다. 계수는 `secrets` 로 뽑고, ==아무 세 조각==이면 열린다.",
      ex: `
소수   2^127 − 1               # 비밀(15바이트)보다 크다
조각   (1, y₁) … (5, y₅)   # y 는 매번 다른 127비트 수
1,3,5 → 비밀     2,3,4 → 비밀     1,2 → 엉뚱한 수`,
      code: [
        [String.raw`Q = 2**127 - 1`, "메르센 소수. 127비트"],
        [String.raw`def split(s, k, n):
    c = [s] + [secrets.randbelow(Q) for _ in range(k - 1)]
    fx = lambda x: sum(a * x**i for i, a in enumerate(c)) % Q
    return [(x, fx(x)) for x in range(1, n + 1)]`, "k − 1차 다항식, 조각 n개"],
        [String.raw`s = int.from_bytes(b"master-key-0001", "big")`, "15바이트 비밀 → 정수"],
        [String.raw`sh = split(s, k=3, n=5)`, "→ 매번 다른 조각 5개"],
        [String.raw`at_zero([sh[0], sh[2], sh[4]], Q) == s`, "→ `True`  조각 1, 3, 5"],
        [String.raw`at_zero(sh[1:4], Q) == s`, "→ `True`  슬라이싱 `[1:4]` 은 조각 2, 3, 4"],
        [String.raw`at_zero(sh[:2], Q) == s`, "→ `False`  두 조각으로는 안 열린다"],
      ],
      trap: "복원한 키를 한 컴퓨터에 모으면 그곳이 단일 실패점이 된다. 그래서 문턱 서명 · MPC 가 나왔다.",
    },
  ],
});
