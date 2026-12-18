/* 데이터 파일 목록. 객체를 담은 파일을 더하면 여기에 이름을 적는다. */
document.write('<script src="assets/sheets.js"><\/script>');
["a-base", "b-hash", "c-sym", "d-pubkey", "e-sign", "f-key", "g-proto", "h-chain", "i-edge"].forEach(function (f) {
  document.write('<script src="data/' + f + '.js"><\/script>');
});
