/* tools/make_sheets.py 가 만든 파일. 손으로 고치지 않는다.
   PAPERS: 손계산 실습 모듈 17개 · SHEETS: 객체 id → [[그림, 제목, 공정 종류, 모듈 번호], ...] */
const PAPERS = {
 "01": {
  "title": "해시 함수 기초",
  "one": "체크섬이 왜 지문이 못 되는지 깨 보고, 8비트 장난감 해시 TH8을 손으로 끝까지 계산한다.",
  "objs": [
   "bytes",
   "hash"
  ],
  "sheet": "https://claude.ai/artifact/7PsZTSxo76RTDjxCrsAqSE",
  "nb": "https://colab.research.google.com/github/JimProKing/hashing_basics_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/hashing_basics_study"
 },
 "02": {
  "title": "MAC과 HMAC",
  "one": "해시에 키를 넣어 태그를 만든다. 잘못 만든 MAC은 길이 확장으로 직접 위조하고, HMAC으로 막는다.",
  "objs": [
   "mac"
  ],
  "sheet": "https://claude.ai/artifact/H8Abzva6B45Vit1BWG2baB",
  "nb": "https://colab.research.google.com/github/JimProKing/hmac_and_mac_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/hmac_and_mac_study"
 },
 "03": {
  "title": "대칭 암호화",
  "one": "XOR 암호에서 출발해 8비트 블록 암호를 손으로 돌리고, ECB·CBC·CTR 모드의 차이와 약점을 종이 위에서 확인한다.",
  "objs": [
   "xor",
   "block-cipher",
   "cipher-mode"
  ],
  "sheet": "https://claude.ai/artifact/8FjsQuqYf9sL21oX76rrAg",
  "nb": "https://colab.research.google.com/github/JimProKing/symmetric_encryption_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/symmetric_encryption_study"
 },
 "04": {
  "title": "비대칭 암호화와 키 교환",
  "one": "두 자리 수의 거듭제곱 나머지만으로 디피-헬먼과 RSA를 끝까지 계산하고, 작은 수와 교과서 RSA가 왜 깨지는지 직접 깨 본다.",
  "objs": [
   "modular",
   "dh",
   "rsa"
  ],
  "sheet": "https://claude.ai/artifact/KLGJtvPq1h1UbLsfCrosp4",
  "nb": "https://colab.research.google.com/github/JimProKing/asymmetric_encryption_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/asymmetric_encryption_study"
 },
 "05": {
  "title": "비밀번호 해시",
  "one": "비밀번호를 해시로 저장할 때 무엇이 새는지 보고, 솔트와 반복으로 사전 공격을 비싸게 만든다.",
  "objs": [
   "password-hash"
  ],
  "sheet": "https://claude.ai/artifact/RnewtGjAD1Cx9t4yMn6H6t",
  "nb": "https://colab.research.google.com/github/JimProKing/password_hashing_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/password_hashing_study"
 },
 "06": {
  "title": "인증 암호화 (AEAD)",
  "one": "암호화만 한 메시지를 조작해 뜻을 뒤집고, 암호문에 MAC을 붙여 같은 조작이 거부되게 만든다.",
  "objs": [
   "aead"
  ],
  "sheet": "https://claude.ai/artifact/THuFKSW1QypyYakDmdEuyN",
  "nb": "https://colab.research.google.com/github/JimProKing/authenticated_encryption_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/authenticated_encryption_study"
 },
 "07": {
  "title": "하이브리드 암호화",
  "one": "비대칭 연산으로는 짧은 비밀만 합의하고, 본문은 그 비밀에서 뽑은 대칭 키로 암호화한다.",
  "objs": [
   "hybrid"
  ],
  "sheet": "https://claude.ai/artifact/A9ijRQwEE3mxHHCCVqnQr3",
  "nb": "https://colab.research.google.com/github/JimProKing/hybrid_encryption_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/hybrid_encryption_study"
 },
 "08": {
  "title": "디지털 서명",
  "one": "해시한 뒤 개인 키로 서명하고 공개 키로 검증한다. 메시지 변조가 걸러지는 것과, 해시 없는 서명이 위조되는 것을 확인한다.",
  "objs": [
   "signature"
  ],
  "sheet": "https://claude.ai/artifact/TLcSTdns1eFgKZkqkVkAVC",
  "nb": "https://colab.research.google.com/github/JimProKing/digital_signatures_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/digital_signatures_study"
 },
 "09": {
  "title": "영지식 증명과 슈노어 서명",
  "one": "약속, 질문, 응답 세 단계로 비밀을 아는 것을 증명한다. 순서를 어기거나 난수를 재사용하면 무너지는 것을 직접 확인하고, 서명으로 바꾼다.",
  "objs": [
   "schnorr"
  ],
  "sheet": "https://claude.ai/artifact/C2rZuQNsij1DrV9vK7NM21",
  "nb": "https://colab.research.google.com/github/JimProKing/schnorr_zkp_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/schnorr_zkp_study"
 },
 "10": {
  "title": "무작위성과 키 파생",
  "one": "흔한 난수 생성기의 다음 출력을 맞히고 상수까지 복구한다. 그리고 비밀 하나에서 용도별 키를 뽑아낸다.",
  "objs": [
   "randomness",
   "kdf"
  ],
  "sheet": "https://claude.ai/artifact/6bxqTYHctC5AhUdK353ck6",
  "nb": "https://colab.research.google.com/github/JimProKing/randomness_and_kdf_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/randomness_and_kdf_study"
 },
 "11": {
  "title": "비밀 분산",
  "one": "비밀을 여러 조각으로 나눠, 정해진 수만큼 모여야만 복원되게 한다. 직선과 포물선으로 직접 나누고 합친다.",
  "objs": [
   "secret-sharing"
  ],
  "sheet": "https://claude.ai/artifact/2Gsq1D7J4gWaA1thDfQ8yz",
  "nb": "https://colab.research.google.com/github/JimProKing/secret_sharing_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/secret_sharing_study"
 },
 "12": {
  "title": "보안 전송: TLS와 래칫",
  "one": "키 교환에 서명을 붙여 중간자를 막고, 세션 키를 만든 뒤, 메시지마다 키를 전진시키는 래칫을 돌린다.",
  "objs": [
   "tls",
   "ratchet"
  ],
  "sheet": "https://claude.ai/artifact/A6VGqrCA96PiQef6uw2dRM",
  "nb": "https://colab.research.google.com/github/JimProKing/tls_and_ratchet_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/tls_and_ratchet_study"
 },
 "13": {
  "title": "사용자 인증과 OTP",
  "one": "비밀 키와 카운터에서 일회용 코드를 손으로 계산하고, 시각 기반 코드와 허용 창, OTP가 막지 못하는 공격을 확인한다.",
  "objs": [
   "otp"
  ],
  "sheet": "https://claude.ai/artifact/3vBSiPdRE4tqgCKYjr55T4",
  "nb": "https://colab.research.google.com/github/JimProKing/otp_and_auth_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/otp_and_auth_study"
 },
 "14": {
  "title": "머클 트리와 작업 증명",
  "one": "거래 네 개를 해시 트리 하나로 묶고 포함 증명을 만든다. 그리고 조건에 맞는 논스를 손으로 찾아 채굴한다.",
  "objs": [
   "merkle",
   "pow"
  ],
  "sheet": "https://claude.ai/artifact/YBcwxwTRtibmVBF4evUgLF",
  "nb": "https://colab.research.google.com/github/JimProKing/merkle_and_pow_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/merkle_and_pow_study"
 },
 "15": {
  "title": "사이드채널",
  "one": "알고리즘은 그대로 두고 구현이 흘리는 정보로 비밀을 알아낸다. 비교 횟수로 PIN을 찾고, 연산 기록에서 지수를 읽는다.",
  "objs": [
   "side-channel"
  ],
  "sheet": "https://claude.ai/artifact/RgUzGKPwgaXA8CX3rFkUf3",
  "nb": "https://colab.research.google.com/github/JimProKing/side_channel_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/side_channel_study"
 },
 "16": {
  "title": "양자 내성과 해시 기반 서명",
  "one": "해시 함수 하나만으로 서명을 만든다. 비밀을 공개하는 것이 곧 서명이고, 그래서 한 번만 쓸 수 있다는 것을 직접 위조하며 확인한다.",
  "objs": [
   "hash-signature"
  ],
  "sheet": "https://claude.ai/artifact/CxEthRW44FCwL5rFrvL2fT",
  "nb": "https://colab.research.google.com/github/JimProKing/hash_based_signature_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/hash_based_signature_study"
 },
 "17": {
  "title": "동형 암호",
  "one": "암호문을 풀지 않고 그대로 곱하고 더한다. RSA의 곱셈 동형과 덧셈 동형 장난감으로 '보지 않고 계산하기'를 손으로 한다.",
  "objs": [
   "homomorphic"
  ],
  "sheet": "https://claude.ai/artifact/NLnpc9xhLs5eBjTQaJ7gq3",
  "nb": "https://colab.research.google.com/github/JimProKing/homomorphic_study/blob/main/practice.ipynb",
  "repo": "https://github.com/JimProKing/homomorphic_study"
 }
};
const SHEETS = {
 "bytes": [
  [
   "01/step_1-1.png",
   "1-1 글자를 숫자로 바꾼다",
   "직접 조작",
   "01"
  ],
  [
   "01/cheatsheet.png",
   "01 커닝 페이퍼",
   "",
   "01"
  ]
 ],
 "hash": [
  [
   "01/step_1-2.png",
   "1-2 XOR 체크섬을 계산한다",
   "직접 조작",
   "01"
  ],
  [
   "01/step_1-3.png",
   "1-3 체크섬을 깨 본다",
   "공격자 역할",
   "01"
  ],
  [
   "01/step_1-4.png",
   "1-4 재료를 늘어놓는다",
   "직접 조작",
   "01"
  ],
  [
   "01/step_1-5.png",
   "1-5 첫 블록을 압축한다",
   "직접 조작",
   "01"
  ],
  [
   "01/step_1-6.png",
   "1-6 나머지 블록을 이어서 압축한다",
   "직접 조작",
   "01"
  ],
  [
   "01/step_1-7.png",
   "1-7 눈사태 효과를 확인한다",
   "직접 조작",
   "01"
  ],
  [
   "01/step_1-8.png",
   "1-8 순서를 바꾸면 지문이 달라지는지 본다 (선택)",
   "직접 조작",
   "01"
  ],
  [
   "01/step_1-9.png",
   "1-9 CAT과 지문이 같은 단어를 확인한다",
   "공격자 역할",
   "01"
  ],
  [
   "01/cheatsheet.png",
   "01 커닝 페이퍼",
   "",
   "01"
  ]
 ],
 "mac": [
  [
   "02/step_2-1.png",
   "2-1 재료를 늘어놓는다",
   "직접 조작",
   "02"
  ],
  [
   "02/step_2-2.png",
   "2-2 태그를 계산한다",
   "직접 조작",
   "02"
  ],
  [
   "02/step_2-3.png",
   "2-3 위조할 메시지를 조립한다",
   "공격자 역할",
   "02"
  ],
  [
   "02/step_2-4.png",
   "2-4 T에서 이어 달린다",
   "공격자 역할",
   "02"
  ],
  [
   "02/step_2-5.png",
   "2-5 서버가 속는지 확인한다",
   "공격자 역할",
   "02"
  ],
  [
   "02/step_2-6.png",
   "2-6 키를 두 개로 만든다",
   "방어 확인",
   "02"
  ],
  [
   "02/step_2-7.png",
   "2-7 안쪽 해시를 계산한다",
   "방어 확인",
   "02"
  ],
  [
   "02/step_2-8.png",
   "2-8 바깥 해시를 계산한다",
   "방어 확인",
   "02"
  ],
  [
   "02/step_2-9.png",
   "2-9 같은 공격을 다시 해 본다",
   "방어 확인",
   "02"
  ],
  [
   "02/step_2-10.png",
   "2-10 MAC이 막는 것과 못 막는 것",
   "확인 문제",
   "02"
  ],
  [
   "02/cheatsheet.png",
   "02 커닝 페이퍼",
   "",
   "02"
  ]
 ],
 "xor": [
  [
   "03/step_3-1.png",
   "3-1 XOR로 암호화하고 복호화한다",
   "직접 조작",
   "03"
  ],
  [
   "03/step_3-2.png",
   "3-2 키를 재사용하면 무엇이 새는지 본다",
   "공격자 역할",
   "03"
  ],
  [
   "03/cheatsheet.png",
   "03 커닝 페이퍼",
   "",
   "03"
  ]
 ],
 "block-cipher": [
  [
   "03/step_3-3.png",
   "3-3 라운드 키 3개를 만든다",
   "직접 조작",
   "03"
  ],
  [
   "03/step_3-4.png",
   "3-4 한 블록을 암호화한다",
   "직접 조작",
   "03"
  ],
  [
   "03/step_3-5.png",
   "3-5 거꾸로 돌려 복호화한다",
   "직접 조작",
   "03"
  ],
  [
   "03/cheatsheet.png",
   "03 커닝 페이퍼",
   "",
   "03"
  ]
 ],
 "cipher-mode": [
  [
   "03/step_3-6.png",
   "3-6 ECB: 블록마다 따로 암호화한다",
   "직접 조작",
   "03"
  ],
  [
   "03/step_3-7.png",
   "3-7 CBC: 앞 암호문을 섞어 넣는다",
   "직접 조작",
   "03"
  ],
  [
   "03/step_3-8.png",
   "3-8 CTR: 블록 암호로 키 스트림을 만든다",
   "직접 조작",
   "03"
  ],
  [
   "03/step_3-9.png",
   "3-9 CBC 암호문을 키 없이 조작한다",
   "공격자 역할",
   "03"
  ],
  [
   "03/cheatsheet.png",
   "03 커닝 페이퍼",
   "",
   "03"
  ]
 ],
 "modular": [
  [
   "04/step_4-1.png",
   "4-1 5의 거듭제곱표를 만든다 (mod 23)",
   "직접 조작",
   "04"
  ],
  [
   "04/step_4-2.png",
   "4-2 제곱-곱 방법으로 19^6 mod 23을 구한다",
   "직접 조작",
   "04"
  ],
  [
   "04/cheatsheet.png",
   "04 커닝 페이퍼",
   "",
   "04"
  ]
 ],
 "dh": [
  [
   "04/step_4-3.png",
   "4-3 공개 값을 만들어 교환한다",
   "직접 조작",
   "04"
  ],
  [
   "04/step_4-4.png",
   "4-4 각자 공유 비밀을 계산한다",
   "직접 조작",
   "04"
  ],
  [
   "04/step_4-5.png",
   "4-5 도청자 Eve가 되어 비밀을 훔친다",
   "공격자 역할",
   "04"
  ],
  [
   "04/step_4-6.png",
   "4-6 중간자 Mallory가 되어 끼어든다",
   "공격자 역할",
   "04"
  ],
  [
   "04/cheatsheet.png",
   "04 커닝 페이퍼",
   "",
   "04"
  ]
 ],
 "rsa": [
  [
   "04/step_4-7.png",
   "4-7 키 쌍을 만든다",
   "직접 조작",
   "04"
  ],
  [
   "04/step_4-8.png",
   "4-8 공개 키로 암호화한다",
   "직접 조작",
   "04"
  ],
  [
   "04/step_4-9.png",
   "4-9 개인 키로 복호화한다",
   "직접 조작",
   "04"
  ],
  [
   "04/step_4-10.png",
   "4-10 추측을 확인한다 (결정적 암호화)",
   "공격자 역할",
   "04"
  ],
  [
   "04/step_4-11.png",
   "4-11 암호문을 고쳐 평문을 두 배로 만든다 (가단성)",
   "공격자 역할",
   "04"
  ],
  [
   "04/step_4-12.png",
   "4-12 n을 소인수분해해 개인 키를 복구한다",
   "공격자 역할",
   "04"
  ],
  [
   "04/cheatsheet.png",
   "04 커닝 페이퍼",
   "",
   "04"
  ]
 ],
 "password-hash": [
  [
   "05/step_5-1.png",
   "5-1 비밀번호를 해시해 저장한다",
   "직접 조작",
   "05"
  ],
  [
   "05/step_5-2.png",
   "5-2 미리 만든 표로 해시를 거꾸로 찾는다",
   "공격자 역할",
   "05"
  ],
  [
   "05/step_5-3.png",
   "5-3 솔트를 붙여 해시한다",
   "방어 확인",
   "05"
  ],
  [
   "05/step_5-4.png",
   "5-4 표 공격을 다시 해 본다",
   "방어 확인",
   "05"
  ],
  [
   "05/step_5-5.png",
   "5-5 해시를 세 번 반복한다",
   "방어 확인",
   "05"
  ],
  [
   "05/step_5-6.png",
   "5-6 공격자의 비용을 계산한다",
   "직접 조작",
   "05"
  ],
  [
   "05/cheatsheet.png",
   "05 커닝 페이퍼",
   "",
   "05"
  ]
 ],
 "aead": [
  [
   "06/step_6-1.png",
   "6-1 CTR로 암호화한다",
   "직접 조작",
   "06"
  ],
  [
   "06/step_6-2.png",
   "6-2 암호문을 조작해 뜻을 뒤집는다",
   "공격자 역할",
   "06"
  ],
  [
   "06/step_6-3.png",
   "6-3 안쪽 해시를 계산한다",
   "방어 확인",
   "06"
  ],
  [
   "06/step_6-4.png",
   "6-4 바깥 해시로 태그를 만든다",
   "방어 확인",
   "06"
  ],
  [
   "06/step_6-5.png",
   "6-5 수신자가 태그를 다시 계산한다",
   "방어 확인",
   "06"
  ],
  [
   "06/step_6-6.png",
   "6-6 AEAD의 조건을 확인한다",
   "확인 문제",
   "06"
  ],
  [
   "06/cheatsheet.png",
   "06 커닝 페이퍼",
   "",
   "06"
  ]
 ],
 "hybrid": [
  [
   "07/step_7-1.png",
   "7-1 n보다 큰 메시지를 암호화한다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-2.png",
   "7-2 일회용 키 쌍을 만든다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-3.png",
   "7-3 공유 비밀을 만든다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-4.png",
   "7-4 공유 비밀에서 키 스트림을 뽑는다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-5.png",
   "7-5 본문을 암호화해 보낸다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-6.png",
   "7-6 개인 키로 공유 비밀을 복원한다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-7.png",
   "7-7 복호화한다",
   "직접 조작",
   "07"
  ],
  [
   "07/step_7-8.png",
   "7-8 구조를 정리한다",
   "확인 문제",
   "07"
  ],
  [
   "07/cheatsheet.png",
   "07 커닝 페이퍼",
   "",
   "07"
  ]
 ],
 "signature": [
  [
   "08/step_8-1.png",
   "8-1 메시지를 해시한다",
   "직접 조작",
   "08"
  ],
  [
   "08/step_8-2.png",
   "8-2 개인 키로 서명한다",
   "직접 조작",
   "08"
  ],
  [
   "08/step_8-3.png",
   "8-3 공개 키로 검증한다",
   "직접 조작",
   "08"
  ],
  [
   "08/step_8-4.png",
   "8-4 메시지를 바꾸면 검증이 깨지는지 본다",
   "공격자 역할",
   "08"
  ],
  [
   "08/step_8-5.png",
   "8-5 해시 없는 서명을 위조한다",
   "공격자 역할",
   "08"
  ],
  [
   "08/step_8-6.png",
   "8-6 MAC과 서명의 차이를 확인한다",
   "확인 문제",
   "08"
  ],
  [
   "08/cheatsheet.png",
   "08 커닝 페이퍼",
   "",
   "08"
  ]
 ],
 "schnorr": [
  [
   "09/step_9-1.png",
   "9-1 공개 키와 약속을 만든다",
   "직접 조작",
   "09"
  ],
  [
   "09/step_9-2.png",
   "9-2 질문을 받고 응답한다",
   "직접 조작",
   "09"
  ],
  [
   "09/step_9-3.png",
   "9-3 Victor가 검증한다",
   "직접 조작",
   "09"
  ],
  [
   "09/step_9-4.png",
   "9-4 질문을 미리 아는 사기꾼이 된다",
   "공격자 역할",
   "09"
  ],
  [
   "09/step_9-5.png",
   "9-5 난수 재사용으로 비밀을 꺼낸다",
   "공격자 역할",
   "09"
  ],
  [
   "09/step_9-6.png",
   "9-6 메시지에 서명한다",
   "직접 조작",
   "09"
  ],
  [
   "09/step_9-7.png",
   "9-7 서명을 검증한다",
   "직접 조작",
   "09"
  ],
  [
   "09/cheatsheet.png",
   "09 커닝 페이퍼",
   "",
   "09"
  ]
 ],
 "randomness": [
  [
   "10/step_10-1.png",
   "10-1 난수 생성기를 돌린다",
   "직접 조작",
   "10"
  ],
  [
   "10/step_10-2.png",
   "10-2 다음 출력을 예측한다",
   "공격자 역할",
   "10"
  ],
  [
   "10/step_10-3.png",
   "10-3 식의 상수까지 알아낸다",
   "공격자 역할",
   "10"
  ],
  [
   "10/step_10-4.png",
   "10-4 시드가 좁으면 생기는 일",
   "확인 문제",
   "10"
  ],
  [
   "10/cheatsheet.png",
   "10 커닝 페이퍼",
   "",
   "10"
  ]
 ],
 "kdf": [
  [
   "10/step_10-5.png",
   "10-5 추출: 비밀을 고른 값으로 만든다",
   "직접 조작",
   "10"
  ],
  [
   "10/step_10-6.png",
   "10-6 확장: 용도 라벨을 붙여 키를 뽑는다",
   "직접 조작",
   "10"
  ],
  [
   "10/step_10-7.png",
   "10-7 키 분리의 효과를 확인한다",
   "확인 문제",
   "10"
  ],
  [
   "10/cheatsheet.png",
   "10 커닝 페이퍼",
   "",
   "10"
  ]
 ],
 "secret-sharing": [
  [
   "11/step_11-1.png",
   "11-1 XOR로 비밀을 둘로 나눈다",
   "직접 조작",
   "11"
  ],
  [
   "11/step_11-2.png",
   "11-2 조각을 만든다",
   "직접 조작",
   "11"
  ],
  [
   "11/step_11-3.png",
   "11-3 두 조각으로 복원한다",
   "직접 조작",
   "11"
  ],
  [
   "11/step_11-4.png",
   "11-4 조각 하나로는 아무것도 모른다는 것을 확인한다",
   "공격자 역할",
   "11"
  ],
  [
   "11/step_11-5.png",
   "11-5 조각을 만든다",
   "직접 조작",
   "11"
  ],
  [
   "11/step_11-6.png",
   "11-6 세 조각으로 복원한다",
   "직접 조작",
   "11"
  ],
  [
   "11/step_11-7.png",
   "11-7 문턱을 확인한다",
   "확인 문제",
   "11"
  ],
  [
   "11/cheatsheet.png",
   "11 커닝 페이퍼",
   "",
   "11"
  ]
 ],
 "tls": [
  [
   "12/step_12-1.png",
   "12-1 키 교환 값을 주고받는다",
   "직접 조작",
   "12"
  ],
  [
   "12/step_12-2.png",
   "12-2 서버가 주고받은 값에 서명한다",
   "직접 조작",
   "12"
  ],
  [
   "12/step_12-3.png",
   "12-3 클라이언트가 서명을 확인한다",
   "직접 조작",
   "12"
  ],
  [
   "12/step_12-4.png",
   "12-4 중간자가 끼어들면 어떻게 되는지 본다",
   "방어 확인",
   "12"
  ],
  [
   "12/step_12-5.png",
   "12-5 세션 키를 만든다",
   "직접 조작",
   "12"
  ],
  [
   "12/cheatsheet.png",
   "12 커닝 페이퍼",
   "",
   "12"
  ]
 ],
 "ratchet": [
  [
   "12/step_12-6.png",
   "12-6 첫 번째 칸을 돌린다",
   "직접 조작",
   "12"
  ],
  [
   "12/step_12-7.png",
   "12-7 두 번째 칸을 돌린다",
   "직접 조작",
   "12"
  ],
  [
   "12/step_12-8.png",
   "12-8 기기가 털렸을 때를 생각한다",
   "확인 문제",
   "12"
  ],
  [
   "12/cheatsheet.png",
   "12 커닝 페이퍼",
   "",
   "12"
  ]
 ],
 "otp": [
  [
   "13/step_13-1.png",
   "13-1 엿들은 비밀번호를 다시 보낸다",
   "공격자 역할",
   "13"
  ],
  [
   "13/step_13-2.png",
   "13-2 카운터 1의 코드를 계산한다",
   "직접 조작",
   "13"
  ],
  [
   "13/step_13-3.png",
   "13-3 카운터 2의 코드를 계산한다",
   "직접 조작",
   "13"
  ],
  [
   "13/step_13-4.png",
   "13-4 시각에서 카운터를 구한다",
   "직접 조작",
   "13"
  ],
  [
   "13/step_13-5.png",
   "13-5 서버가 허용 창으로 검증한다",
   "직접 조작",
   "13"
  ],
  [
   "13/step_13-6.png",
   "13-6 OTP가 막는 것과 못 막는 것",
   "확인 문제",
   "13"
  ],
  [
   "13/cheatsheet.png",
   "13 커닝 페이퍼",
   "",
   "13"
  ]
 ],
 "merkle": [
  [
   "14/step_14-1.png",
   "14-1 잎을 해시한다",
   "직접 조작",
   "14"
  ],
  [
   "14/step_14-2.png",
   "14-2 둘씩 묶어 위로 올린다",
   "직접 조작",
   "14"
  ],
  [
   "14/step_14-3.png",
   "14-3 포함 증명을 만든다",
   "직접 조작",
   "14"
  ],
  [
   "14/step_14-4.png",
   "14-4 거래 하나를 바꾸면 어떻게 되는지 본다",
   "공격자 역할",
   "14"
  ],
  [
   "14/cheatsheet.png",
   "14 커닝 페이퍼",
   "",
   "14"
  ]
 ],
 "pow": [
  [
   "14/step_14-5.png",
   "14-5 논스를 하나씩 넣어 본다",
   "직접 조작",
   "14"
  ],
  [
   "14/step_14-6.png",
   "14-6 난이도와 변조 비용을 계산한다",
   "확인 문제",
   "14"
  ],
  [
   "14/cheatsheet.png",
   "14 커닝 페이퍼",
   "",
   "14"
  ]
 ],
 "side-channel": [
  [
   "15/step_15-1.png",
   "15-1 검사 코드가 하는 일을 따라간다",
   "직접 조작",
   "15"
  ],
  [
   "15/step_15-2.png",
   "15-2 첫 자리를 찾는다",
   "공격자 역할",
   "15"
  ],
  [
   "15/step_15-3.png",
   "15-3 둘째, 셋째 자리를 찾는다",
   "공격자 역할",
   "15"
  ],
  [
   "15/step_15-4.png",
   "15-4 비용을 비교한다",
   "공격자 역할",
   "15"
  ],
  [
   "15/step_15-5.png",
   "15-5 고친 검사 코드를 따라간다",
   "방어 확인",
   "15"
  ],
  [
   "15/step_15-6.png",
   "15-6 연산 기록에서 지수를 복원한다",
   "공격자 역할",
   "15"
  ],
  [
   "15/cheatsheet.png",
   "15 커닝 페이퍼",
   "",
   "15"
  ]
 ],
 "hash-signature": [
  [
   "16/step_16-1.png",
   "16-1 비밀 네 개를 해시해 공개 키를 만든다",
   "직접 조작",
   "16"
  ],
  [
   "16/step_16-2.png",
   "16-2 메시지 `10`에 서명한다",
   "직접 조작",
   "16"
  ],
  [
   "16/step_16-3.png",
   "16-3 검증한다",
   "직접 조작",
   "16"
  ],
  [
   "16/step_16-4.png",
   "16-4 두 번째 서명을 본다",
   "공격자 역할",
   "16"
  ],
  [
   "16/step_16-5.png",
   "16-5 서명자가 서명한 적 없는 메시지를 위조한다",
   "공격자 역할",
   "16"
  ],
  [
   "16/step_16-6.png",
   "16-6 크기와 양자 내성을 계산한다",
   "확인 문제",
   "16"
  ],
  [
   "16/cheatsheet.png",
   "16 커닝 페이퍼",
   "",
   "16"
  ]
 ],
 "homomorphic": [
  [
   "17/step_17-1.png",
   "17-1 두 수를 암호화한다",
   "직접 조작",
   "17"
  ],
  [
   "17/step_17-2.png",
   "17-2 서버가 암호문끼리 곱한다",
   "직접 조작",
   "17"
  ],
  [
   "17/step_17-3.png",
   "17-3 주인이 복호화한다",
   "직접 조작",
   "17"
  ],
  [
   "17/step_17-4.png",
   "17-4 덧셈도 되는지 본다",
   "확인 문제",
   "17"
  ],
  [
   "17/step_17-5.png",
   "17-5 각자 급여를 암호화한다",
   "직접 조작",
   "17"
  ],
  [
   "17/step_17-6.png",
   "17-6 서버가 암호문을 더한다",
   "직접 조작",
   "17"
  ],
  [
   "17/step_17-7.png",
   "17-7 합계만 복호화한다",
   "직접 조작",
   "17"
  ],
  [
   "17/step_17-8.png",
   "17-8 한계를 정리한다",
   "확인 문제",
   "17"
  ],
  [
   "17/cheatsheet.png",
   "17 커닝 페이퍼",
   "",
   "17"
  ]
 ]
};
