/* 그룹: 프로토콜 — TLS · 래칫 · OTP */

LAB.add({
  id: "tls", g: "proto", name: "TLS", en: "TLS 1.3 · ssl",
  one: "키 교환 + 서명 + 키 파생 + 인증 암호화를 엮은 안전한 통로.",
  needs: ["ecdh", "signature", "kdf", "aead"],
  mods: [
    {
      id: "ephemeral", t: "연결마다 양쪽이 임시 키를 하나씩 내놓는다",
      key: "클라이언트는 A, 서버는 B 를 보내고 둘 다 같은 공유 비밀을 얻는다. 연결이 끝나면 ==임시 키는 버린다==.",
      ex: `
p = 23, g = 5
클라이언트 a = 6     A = 5^6  mod 23 =  8  → 08
서버       b = 15    B = 5^15 mod 23 = 19  → 13
공유 비밀  B^a = A^b = 2 (mod 23)          # 둘만 안다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric.x25519 import (
    X25519PrivateKey)
from cryptography.hazmat.primitives.serialization import (
    Encoding, PublicFormat)`, "임시 키 교환은 X25519"],
        [String.raw`def raw(pub):
    return pub.public_bytes(Encoding.Raw, PublicFormat.Raw)`, "공개 키 → 32바이트 그대로"],
        [String.raw`c_eph = X25519PrivateKey.generate()
s_eph = X25519PrivateKey.generate()`, "클라이언트 a, 서버 b 역할. 연결마다 새로"],
        [String.raw`A, B = raw(c_eph.public_key()), raw(s_eph.public_key())`, "주고받는 값. 각 32바이트"],
        [String.raw`c_eph.exchange(s_eph.public_key()) == s_eph.exchange(c_eph.public_key())`, "→ `True`  같은 32바이트 공유 비밀"],
      ],
      trap: "키 교환만으로는 상대가 누구인지 모른다. 중간자가 양쪽과 따로 교환할 수 있다.",
    },
    {
      id: "sign-transcript", t: "서버는 주고받은 값 전체에 서명한다",
      key: "서버는 '내가 B 를 보냈고 네 A 를 받았다'(대화 기록)에 ==장기 신원 키로 서명==한다. TLS 1.3 의 CertificateVerify 다.",
      ex: `
대화 기록   A ‖ B = 08 13
TH8(08 13)  → F8 = 248
h = 248 mod 33 = 17
s = 17^7 mod 33 = 8          # 서버 개인 키 d = 7
서버가 보내는 것  (B, s) = (13, 8)`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey)`, "서명은 Ed25519"],
        [String.raw`server_id = Ed25519PrivateKey.generate()`, "서버의 장기 신원 키. 인증서에 공개 키가 든다"],
        [String.raw`trusted = server_id.public_key()`, "클라이언트가 CA 인증서를 거쳐 믿게 된 공개 키"],
        [String.raw`transcript = A + B`, "32 + 32 = 64바이트 대화 기록"],
        [String.raw`sig = server_id.sign(transcript)`, "→ 64바이트 서명"],
      ],
      trap: "B 하나에만 서명하면 옛 연결의 (B, 서명)을 다시 쓸 수 있다. 양쪽 값을 다 넣는다.",
    },
    {
      id: "verify", t: "클라이언트가 서명을 확인해야 서버를 믿는다",
      key: "클라이언트는 ==자기가 보낸 A 와 받은 B== 로 같은 기록을 만들어 검증한다. 맞으면 이 B 는 진짜 서버 것이다.",
      ex: `
내가 계산한 h = TH8(08 13) mod 33 = 17
s^3 mod 33 = 8^3 = 512 mod 33 = 17
17 = 17   → 서버 인증 성공`,
      code: [
        [String.raw`from cryptography.exceptions import InvalidSignature`, ""],
        [String.raw`def check(sig, a, b):
    try:
        trusted.verify(sig, a + b)
        return True
    except InvalidSignature:
        return False`, "`verify` 는 맞으면 조용히, 틀리면 예외. `try/except` 로 참/거짓으로"],
        [String.raw`check(sig, A, B)`, "→ `True`"],
      ],
      trap: "검증 코드를 빼먹어도 연결은 잘 된다. 그래서 '되긴 되는데 안전하지 않은' 코드가 많다.",
    },
    {
      id: "mitm", t: "중간자가 B 를 바꾸면 서명이 안 맞는다",
      key: "Mallory 는 서버 개인 키가 없어 서명을 새로 못 만든다. 바꾼 B 와 옛 서명은 ==어긋나고== 연결이 끊긴다.",
      ex: `
Mallory 가 B 를 0B(11)로 바꿈, s = 8 은 그대로
클라이언트  TH8(08 0B) → 81 = 129
            h = 129 mod 33 = 30
s^3 mod 33 = 17  ≠  30   → 연결 끊기     # 중간자 공격이 막혔다`,
      code: [
        [String.raw`m_eph = X25519PrivateKey.generate()`, "Mallory 의 임시 키"],
        [String.raw`B_fake = raw(m_eph.public_key())`, "B 자리에 끼워 넣을 32바이트"],
        [String.raw`check(sig, A, B_fake)`, "→ `False`  서버 서명은 진짜 B 에 걸려 있다"],
        [String.raw`m_sig = Ed25519PrivateKey.generate().sign(A + B_fake)`, "자기 키로 새로 서명해 봐도"],
        [String.raw`check(m_sig, A, B_fake)`, "→ `False`  `trusted` 공개 키와 안 맞는다"],
      ],
      trap: "인증서 경고를 '계속 진행'으로 넘기면 이 검사를 스스로 끈 것이다.",
    },
    {
      id: "session-key", t: "세션 키는 공유 비밀과 대화 기록에서 뽑는다",
      key: "HKDF 에 공유 비밀을 넣고 info 에 대화 기록을 넣는다. 한쪽이라도 ==다른 값을 봤다면 키가 달라==진다. 방향마다 키를 따로 쓴다.",
      ex: `
세션 키 = TH8(S, A, B) = TH8(02 08 13) → 62
실제:  HKDF(공유 비밀, info = 대화 기록) → 64바이트
       앞 32바이트  클라이언트 → 서버
       뒤 32바이트  서버 → 클라이언트`,
      code: [
        [String.raw`from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF`, ""],
        [String.raw`def keys(shared):
    okm = HKDF(algorithm=hashes.SHA256(), length=64,
               salt=None, info=transcript).derive(shared)
    return okm[:32], okm[32:]`, "32바이트 비밀 → 64바이트 → 방향별 키 두 개"],
        [String.raw`c_keys = keys(c_eph.exchange(s_eph.public_key()))
s_keys = keys(s_eph.exchange(c_eph.public_key()))`, "양쪽이 따로 계산"],
        [String.raw`c_keys == s_keys`, "→ `True`"],
      ],
      trap: "공유 비밀을 그대로 AES 키로 쓰지 않는다. 대화 기록이 빠지면 키가 연결에 묶이지 않는다.",
    },
    {
      id: "record", t: "레코드는 AES-GCM 으로 싸고 번호를 논스로 쓴다",
      key: "레코드마다 번호가 1씩 올라 ==논스가 겹치지 않는다==. 순서를 바꾸거나 다시 보낸 레코드는 태그가 안 맞는다.",
      ex: `
번호 0 → 논스 00 00 … 00  (12바이트)
번호 1 → 논스 00 00 … 01
평문 14바이트 → 암호문 14 + 태그 16 = 30바이트
번호 1 로 번호 0 레코드를 열면 → InvalidTag`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag`, ""],
        [String.raw`def nonce(seq):
    return seq.to_bytes(12, "big")`, "번호 → 12바이트. 실제 TLS 1.3 은 IV ⊕ 번호"],
        [String.raw`rec = AESGCM(c_keys[0]).encrypt(nonce(0), b"GET / HTTP/1.1", None)`, "14바이트 → 30바이트"],
        [String.raw`AESGCM(s_keys[0]).decrypt(nonce(0), rec, None)`, "→ `b'GET / HTTP/1.1'`  서버가 연다"],
        [String.raw`try:
    AESGCM(s_keys[0]).decrypt(nonce(1), rec, None)
except InvalidTag:
    replay_caught = True`, "다음 번호 자리에 같은 레코드를 다시 보내면 `InvalidTag`"],
      ],
      trap: "레코드 번호를 0 으로 되돌리면 같은 키에서 논스가 겹쳐 GCM 이 무너진다.",
    },
    {
      id: "ssl-context", t: "실전에서는 직접 짜지 않고 ssl 기본 설정을 쓴다",
      key: "`ssl.create_default_context()` 가 ==인증서 검증과 이름 확인==을 켠 상태로 준다. 바꿀 것은 최소 버전 정도다.",
      ex: `
create_default_context()
  verify_mode      CERT_REQUIRED   # 인증서 사슬을 검증한다
  check_hostname   True            # 인증서 이름 = 접속한 주소?
  minimum_version  TLSv1_2         # 낡은 버전 거부
  → TLSv1_3 으로 올릴 수 있다`,
      code: [
        [String.raw`import ssl`, "표준 라이브러리 TLS. 안은 OpenSSL"],
        [String.raw`ctx = ssl.create_default_context()`, "시스템 CA 인증서까지 불러온다. 접속은 하지 않는다"],
        [String.raw`ctx.verify_mode == ssl.CERT_REQUIRED, ctx.check_hostname`, "→ `(True, True)`"],
        [String.raw`ctx.minimum_version`, "→ `<TLSVersion.TLSv1_2: 771>`"],
        [String.raw`ctx.minimum_version = ssl.TLSVersion.TLSv1_3`, "TLS 1.3 만 받게 올린다"],
      ],
      trap: "`check_hostname = False`, `CERT_NONE` 은 '아무 서버나 믿는다'는 뜻이다. 중간자가 그대로 통과한다.",
    },
  ],
});

LAB.add({
  id: "ratchet", g: "proto", name: "래칫 · 종단 간 암호화", en: "Double Ratchet · Signal",
  one: "메시지마다 키를 한 칸 돌리고 옛 키는 지우는 톱니바퀴.",
  needs: ["kdf", "ecdh"],
  mods: [
    {
      id: "chain-step", t: "사슬 키 하나에서 메시지 키와 다음 사슬 키가 나온다",
      key: "메시지 키 = HMAC(사슬 키, `01`), 다음 사슬 키 = HMAC(사슬 키, `02`). 한 칸 돌리면 ==옛 사슬 키는 지운다==.",
      ex: `
사슬 키 0 = 62 (세션 키)
  메시지 키 1 = TH8(62, 01) = 76
  사슬 키 1   = TH8(62, 02) = C9     # 62 는 지운다
  메시지 키 2 = TH8(C9, 01) = 5E
  사슬 키 2   = TH8(C9, 02) = F8`,
      fig: `<svg viewBox="0 0 560 150" font-family="monospace" font-size="14" fill="none" stroke="currentColor" stroke-width="1.5"><defs><marker id="rt-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor" stroke="none"/></marker></defs><g><rect x="10" y="14" width="100" height="36" rx="6" stroke-dasharray="4 3"/><rect x="160" y="14" width="100" height="36" rx="6" stroke-dasharray="4 3"/><rect x="310" y="14" width="100" height="36" rx="6"/><rect x="460" y="14" width="90" height="36" rx="6" stroke-dasharray="2 4"/><rect x="160" y="100" width="100" height="36" rx="6"/><rect x="310" y="100" width="100" height="36" rx="6"/></g><g marker-end="url(#rt-ar)"><path d="M110 32H158"/><path d="M260 32H308"/><path d="M410 32H458"/><path d="M90 50L190 98"/><path d="M240 50L340 98"/></g><g fill="currentColor" stroke="none" text-anchor="middle"><text x="60" y="37">CK0 62</text><text x="210" y="37">CK1 C9</text><text x="360" y="37">CK2 F8</text><text x="505" y="37">CK3</text><text x="210" y="123">MK1 76</text><text x="360" y="123">MK2 5E</text><text x="134" y="26" font-size="11">02</text><text x="284" y="26" font-size="11">02</text><text x="434" y="26" font-size="11">02</text><text x="128" y="82" font-size="11">01</text><text x="278" y="82" font-size="11">01</text></g></svg>`,
      code: [
        [String.raw`import hashlib, hmac`, ""],
        [String.raw`def step(ck):
    mk = hmac.new(ck, b"\x01", hashlib.sha256).digest()
    nxt = hmac.new(ck, b"\x02", hashlib.sha256).digest()
    return mk, nxt`, "`b\"\\x01\"` 은 바이트 하나 `01`. 32바이트 → 32바이트 두 개"],
        [String.raw`ck0 = bytes.fromhex("62" * 32)`, "장난감 세션 키 `62` 를 32바이트로 늘린 것"],
        [String.raw`mk1, ck1 = step(ck0)`, "튜플 풀기: 메시지 키 1, 사슬 키 1"],
        [String.raw`mk1.hex()[:8], ck1.hex()[:8]`, "→ `('06ae5ae2', '119db469')`  두 키는 서로 무관하다"],
      ],
      trap: "메시지 키와 사슬 키를 같은 입력으로 만들면 메시지 키가 곧 다음 사슬 키가 된다.",
    },
    {
      id: "per-message", t: "메시지마다 다른 키로 암호화한다",
      key: "메시지 키는 ==딱 한 번만== 쓰고 버린다. 키가 매번 새것이라 논스를 고정해도 겹치지 않는다.",
      ex: `
메시지 1  'H' = 48  ⊕ 메시지 키 1 (76) = 3E
메시지 2  'I' = 49  ⊕ 메시지 키 2 (5E) = 17
보내는 암호문  3E 17                 # 키가 다르니 패턴이 안 보인다`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.ciphers.aead import AESGCM`, ""],
        [String.raw`N0 = bytes(12)`, "`00` 12개. 키를 한 번만 쓰니 고정 논스로 충분"],
        [String.raw`mk2, ck2 = step(ck1)`, "한 칸 더 돌린다"],
        [String.raw`c1 = AESGCM(mk1).encrypt(N0, b"H", None)
c2 = AESGCM(mk2).encrypt(N0, b"I", None)`, "각 1바이트 → 17바이트(태그 16 포함)"],
        [String.raw`c1.hex()[:2], c2.hex()[:2]`, "→ `('51', '02')`  암호문 첫 바이트"],
      ],
      trap: "같은 메시지 키로 두 번 암호화하면 고정 논스가 겹쳐 GCM 이 무너진다.",
    },
    {
      id: "forward-secrecy", t: "옛 키를 지우면 지난 메시지는 못 연다",
      key: "기기에 남은 것은 최신 사슬 키뿐이다. 해시는 거꾸로 못 가니 훔쳐도 ==지난 메시지 키는 안 나온다==(순방향 비밀성).",
      ex: `
기기에 남은 것   사슬 키 2 = F8      # 공격자가 훔쳤다
F8 → C9 → 62 ?   해시는 거꾸로 못 간다
메시지 키 1 (76), 2 (5E)  계산 불가  → 3E 17 은 못 연다`,
      code: [
        [String.raw`del ck0, ck1, mk1, mk2`, "`del` 로 옛 키를 지운다"],
        [String.raw`stolen = ck2`, "공격자가 기기에서 훔친 사슬 키"],
        [String.raw`from cryptography.exceptions import InvalidTag`, ""],
        [String.raw`past_safe = False
try:
    AESGCM(step(stolen)[0]).decrypt(N0, c1, None)
except InvalidTag:
    past_safe = True`, "앞으로 돌린 키로 지난 메시지를 열어 본다"],
        [String.raw`past_safe`, "→ `True`  `InvalidTag`. 지난 메시지는 안전"],
      ],
      trap: "지난 메시지 키를 '혹시 몰라' 남겨 두면 순방향 비밀성이 사라진다.",
    },
    {
      id: "future-exposed", t: "훔친 사슬 키로 앞으로의 메시지는 읽힌다",
      key: "해시 사슬은 ==앞으로는 누구나== 돌릴 수 있다. 사슬 키 하나를 훔치면 그 뒤 메시지는 전부 열린다.",
      ex: `
훔친 F8
  메시지 키 3 = TH8(F8, 01)    # 계산된다
  사슬 키 3   = TH8(F8, 02)    # 그 뒤도 계속
→ 해시 래칫만으로는 앞으로를 못 지킨다`,
      code: [
        [String.raw`mk3, ck3 = step(ck2)`, "진짜 앱이 한 칸 돌린다"],
        [String.raw`c3 = AESGCM(mk3).encrypt(N0, b"see you at 9", None)`, "세 번째 메시지"],
        [String.raw`a_mk3, a_ck3 = step(stolen)`, "공격자도 똑같이 한 칸 돌린다"],
        [String.raw`AESGCM(a_mk3).decrypt(N0, c3, None)`, "→ `b'see you at 9'`  읽혔다"],
      ],
      trap: "'래칫을 쓰니 기기가 털려도 안전하다'는 절반만 맞다. 지난 것만 안전하다.",
    },
    {
      id: "dh-step", t: "새 DH 를 섞으면 공격자가 다시 잠긴다",
      key: "새 임시 키로 DH 를 하고 그 값을 루트 키와 함께 HKDF 에 넣어 ==새 사슬을 시작==한다. 공격자는 새 개인 키를 모른다.",
      ex: `
공격자가 가진 것: 루트 키, 사슬 키 F8
앨리스 차례: 새 임시 키 a' 생성 → 공개 키만 보낸다
새 사슬 키 = HKDF(루트 키, DH(a', 밥 공개 키))
공격자는 a' 를 모른다 → DH 값 모름 → 다시 잠김   # 침해 후 회복`,
      code: [
        [String.raw`from cryptography.hazmat.primitives.asymmetric.x25519 import (
    X25519PrivateKey)
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF`, ""],
        [String.raw`def kdf_rk(rk, dh):
    okm = HKDF(algorithm=hashes.SHA256(), length=64,
               salt=rk, info=b"ratchet").derive(dh)
    return okm[:32], okm[32:]`, "루트 키가 솔트. → 새 루트 키, 새 사슬 키 (각 32바이트)"],
        [String.raw`rk = bytes(32)
a_new = X25519PrivateKey.generate()
bob = X25519PrivateKey.generate()`, "공격자 몰래 앨리스가 새 임시 키를 만든다"],
        [String.raw`rk, ck_new = kdf_rk(rk, a_new.exchange(bob.public_key()))`, "DH 결과를 섞어 새 사슬"],
        [String.raw`guess = X25519PrivateKey.generate().exchange(bob.public_key())`, "공격자는 아무 개인 키로 DH 를 흉내 낼 뿐이다"],
        [String.raw`kdf_rk(bytes(32), guess)[1] == ck_new`, "→ `False`  새 개인 키 없이는 새 사슬 키가 안 나온다"],
      ],
      trap: "DH 래칫도 공격자가 기기에 계속 머물면 소용없다. 회복은 '한 번 훔친 뒤 떠난' 경우다.",
    },
    {
      id: "double", t: "대화가 오갈 때마다 DH 톱니, 메시지마다 해시 톱니",
      key: "보낼 차례가 바뀔 때마다 보내는 쪽이 ==새 임시 키==로 DH 래칫을 돌리고, 그 사이 메시지는 해시 래칫으로 돌린다. 이것이 더블 래칫이다.",
      ex: `
턴1  앨리스 새 키 → DH → 루트 키 1, 사슬 1 → 메시지마다 해시
턴2  밥 새 키     → DH → 루트 키 2, 사슬 2
턴3  앨리스 새 키 → DH → 루트 키 3, 사슬 3
양쪽은 공개 키만 주고받고 같은 사슬 키를 얻는다`,
      code: [
        [String.raw`rk_s = rk_r = bytes(32)
peer = X25519PrivateKey.generate()
same, chains = [], set()`, "보내는 쪽 · 받는 쪽의 루트 키, 상대의 마지막 키"],
        [String.raw`for turn in range(3):
    me = X25519PrivateKey.generate()
    rk_s, ck_s = kdf_rk(rk_s, me.exchange(peer.public_key()))
    rk_r, ck_r = kdf_rk(rk_r, peer.exchange(me.public_key()))
    same.append(ck_s == ck_r)
    chains.add(ck_s)
    peer = me`, "턴마다 새 키. 이번 보낸 사람 키가 다음 턴의 상대 키"],
        [String.raw`same, len(chains)`, "→ `([True, True, True], 3)`  매 턴 같은 키, 턴마다 새 사슬"],
      ],
      trap: "더블 래칫은 직접 짜지 않는다. 메시지 순서 뒤바뀜 · 건너뛴 키 처리까지 들어간 시그널 구현을 쓴다.",
    },
  ],
});

LAB.add({
  id: "otp", g: "proto", name: "OTP", en: "HOTP · TOTP · RFC 4226/6238",
  one: "공유 키와 카운터(시각)를 HMAC 에 넣고 짧게 자른 일회용 코드.",
  needs: ["mac"],
  mods: [
    {
      id: "replay", t: "비밀번호는 엿들으면 그대로 다시 쓸 수 있다",
      key: "비밀번호는 매번 ==같은 값==을 보낸다. 서버는 어제 것과 오늘 재전송을 구분하지 못한다.",
      ex: `
어제  로그인 "GO"           # 공격자가 엿들었다
오늘  공격자가 "GO" 재전송   → 통과
→ 매번 달라지는 두 번째 값이 필요하다`,
      code: [
        [String.raw`import hashlib, hmac`, ""],
        [String.raw`stored = hashlib.sha256(b"GO").digest()`, "서버는 비밀번호 해시만 둔다(실제로는 느린 해시)"],
        [String.raw`def login(pw):
    h = hashlib.sha256(pw).digest()
    return hmac.compare_digest(h, stored)`, "같은지 상수 시간으로 비교"],
        [String.raw`sniffed = b"GO"`, "어제 엿들은 값"],
        [String.raw`login(sniffed), login(sniffed)`, "→ `(True, True)`  몇 번이고 통과"],
      ],
      trap: "비밀번호를 해시로 저장해도 재전송은 못 막는다. 보내는 값이 늘 같기 때문이다.",
    },
    {
      id: "hotp", t: "HOTP = HMAC(키, 카운터) 를 짧게 자른 것",
      key: "기기와 서버가 비밀 키를 나눠 갖고 ==카운터를 HMAC== 한다. 카운터는 8바이트 big-endian 이다.",
      ex: `
키 53, 카운터 01                      (HMAC-TH8)
안쪽 키 53⊕36 = 65,  바깥 키 53⊕5C = 0F
안쪽 해시 TH8(65 01) = D4
바깥 해시 TH8(0F D4) = B8 = 184
코드 = 184 mod 100 = 84               # 끝 두 자리`,
      code: [
        [String.raw`import struct`, "정수 ↔ 바이트 포장(표준 라이브러리)"],
        [String.raw`secret = b"12345678901234567890"`, "RFC 4226 시험용 20바이트 키"],
        [String.raw`msg = struct.pack(">Q", 0)`, "`>Q` 는 big-endian 8바이트 정수. 카운터 0 → 8바이트"],
        [String.raw`mac = hmac.new(secret, msg, hashlib.sha1).digest()`, "HOTP 기본은 SHA-1. 20바이트"],
        [String.raw`mac.hex()`, "→ `'cc93cf18508d9493…'`"],
      ],
      trap: "여기서 SHA-1 은 충돌 저항이 아니라 HMAC 으로 쓰여서 아직 안전하다.",
    },
    {
      id: "truncate", t: "동적 자르기: 마지막 4비트가 어디를 자를지 정한다",
      key: "마지막 바이트의 아래 4비트가 위치다. 거기서 4바이트를 떼어 맨 위 비트를 끄고 ==10^6 으로 나눈 나머지==가 6자리 코드다.",
      ex: `
HMAC 20바이트   cc 93 cf 18 50 … e4 b0
마지막 b0 → 아래 4비트 0 → 0번 바이트부터 4개
cc 93 cf 18 → 맨 위 비트 끄기 → 4c 93 cf 18
= 1284755224 → mod 10^6 → 755224`,
      code: [
        [String.raw`offset = mac[-1] & 0x0F`, "`& 0x0F` 는 아래 4비트만. → `0`"],
        [String.raw`part = mac[offset:offset + 4]`, "슬라이싱: 4바이트를 떼어 낸다"],
        [String.raw`num = int.from_bytes(part, "big") & 0x7FFFFFFF`, "부호 비트를 끈다. → `1284755224`"],
        [String.raw`str(num % 10**6).zfill(6)`, "`zfill(6)` 은 앞을 0으로 채워 6자리. → `'755224'`"],
        [String.raw`assert str(num % 10**6).zfill(6) == "755224"`, "RFC 4226 부록 D 의 카운터 0 값"],
      ],
      trap: "`str(num % 10**6)` 만 쓰면 `012345` 같은 코드가 5자리가 된다. 앞 0 을 채운다.",
    },
    {
      id: "counter", t: "카운터가 1만 바뀌어도 코드는 전혀 다르다",
      key: "버튼을 누를 때마다 카운터가 올라간다. 지난 코드를 엿들어도 ==키 없이는 다음 코드를 못 만든다==.",
      ex: `
장난감  카운터 1 → 84      카운터 2 → 13
RFC     카운터 0 → 755224
        카운터 1 → 287082
        카운터 2 → 359152      # 1 차이에 전혀 다른 코드`,
      code: [
        [String.raw`def hotp(key, counter, digits=6):
    m = hmac.new(key, struct.pack(">Q", counter),
                 hashlib.sha1).digest()
    o = m[-1] & 0x0F
    n = int.from_bytes(m[o:o + 4], "big") & 0x7FFFFFFF
    return str(n % 10**digits).zfill(digits)`, "앞 두 모듈을 함수 하나로"],
        [String.raw`[hotp(secret, c) for c in range(3)]`, "→ `['755224', '287082', '359152']`"],
      ],
      trap: "HOTP 는 기기와 서버의 카운터가 어긋날 수 있다. 서버는 몇 칸 앞까지 찾아본다.",
    },
    {
      id: "totp", t: "TOTP 는 시각 ÷ 30 을 카운터로 쓴다",
      key: "버튼 대신 시계다. 카운터 = 유닉스 시각 ÷ 30 의 몫. 그래서 ==30초마다 코드가 바뀐다==.",
      ex: `
카운터 = 흐른 초 ÷ 30 의 몫
75초 → 2 → 코드 13            (장난감)
59초 → 1 → 94287082           (RFC 6238, 8자리)`,
      code: [
        [String.raw`def totp(key, t, step=30, digits=6):
    return hotp(key, int(t // step), digits)`, "`//` 는 몫. 시각 → 카운터"],
        [String.raw`totp(secret, 59, digits=8)`, "→ `'94287082'`  RFC 6238 시험 벡터(SHA-1)"],
        [String.raw`totp(secret, 75) == hotp(secret, 2)`, "→ `True`  75초 = 카운터 2"],
        [String.raw`import time
totp(secret, time.time())`, "→ 매번 다른 6자리. 지금 앱이 보여 주는 코드"],
      ],
      trap: "기기 시계가 몇 분 틀리면 맞는 키로도 코드가 계속 거부된다.",
    },
    {
      id: "window", t: "서버는 앞뒤 한 칸까지 받아 준다",
      key: "기기와 서버 시계는 조금씩 어긋난다. 서버는 ==자기 카운터 ± 1== 칸의 코드를 다 받아 준다.",
      ex: `
사용자 75초 → 카운터 2, 코드 13
서버  95초  → 카운터 3, 받는 칸 2,3,4  → 통과
서버 130초  → 카운터 4, 받는 칸 3,4,5  → 거부`,
      code: [
        [String.raw`def verify(key, code, now, window=1):
    c = int(now // 30)
    return any(hmac.compare_digest(code, hotp(key, c + d))
               for d in range(-window, window + 1))`, "`any(...)` 는 하나라도 맞으면 `True`"],
        [String.raw`code = totp(secret, 75)`, "카운터 2 의 코드"],
        [String.raw`verify(secret, code, 95), verify(secret, code, 130)`, "→ `(True, False)`"],
      ],
      trap: "창을 넓힐수록 편하지만 엿들은 코드가 살아 있는 시간도 길어진다. 쓴 카운터는 기록해 재사용을 막는다.",
    },
    {
      id: "base32", t: "QR 코드에 든 것은 Base32 로 적은 비밀 키다",
      key: "처음 등록할 때 서버가 키를 ==Base32 글자==로 바꿔 QR 에 담는다. 앱은 그것을 되돌려 HMAC 키로 쓴다.",
      ex: `
키 20바이트   31 32 33 34 …   ("1234…")
Base32       GEZDGNBVGY3TQOJQ…  32글자    # A~Z, 2~7 만
QR 안의 글   otpauth://totp/Example:alice?secret=GEZD…`,
      code: [
        [String.raw`import base64`, ""],
        [String.raw`b32 = base64.b32encode(secret).decode()`, "20바이트 → 32글자. → `'GEZDGNBVGY3TQOJQ…'`"],
        [String.raw`base64.b32decode(b32) == secret`, "→ `True`  키 없이 바로 되돌려진다"],
        [String.raw`uri = "otpauth://totp/Example:alice?secret=" + b32`, "인증 앱이 읽는 QR 내용"],
      ],
      trap: "QR 화면을 찍힌 것은 키를 통째로 넘겨준 것이다. Base32 는 암호가 아니다.",
    },
    {
      id: "limits", t: "OTP 는 실시간 피싱 중계와 서버 유출을 못 막는다",
      key: "가짜 사이트가 코드를 받아 ==창 안에 바로 중계==하면 통과한다. 서버의 공유 키가 새면 누구나 코드를 만든다.",
      ex: `
실시간 피싱  가짜 사이트가 코드 받아 10초 뒤 진짜에 입력 → 통과
서버 유출    비밀 키가 새면 공격자도 같은 코드 생성     → 예
막는 것      FIDO2 · 패스키: 사이트 주소에 서명, 서버엔 공개 키만`,
      code: [
        [String.raw`phished = totp(secret, 1000)`, "피해자가 1000초에 가짜 사이트에 입력한 코드"],
        [String.raw`verify(secret, phished, 1010)`, "→ `True`  공격자가 10초 뒤 진짜 사이트에 중계"],
        [String.raw`leaked = base64.b32decode(b32)`, "서버 DB 에서 샌 Base32 비밀"],
        [String.raw`totp(leaked, 2000) == totp(secret, 2000)`, "→ `True`  공격자도 같은 코드를 만든다"],
      ],
      trap: "SMS 로 받는 코드는 암호학적 보호가 없고 번호 탈취(심 스와핑)에 뚫린다.",
    },
  ],
});
