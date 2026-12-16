// 전국 영화 나들이 · 오시우(paruparuparuparu)
// 13주차 fetchJSON, setState, escapeHTML 사용. AI 사용 내역은 사이트 README에 기록.
const region = document.getElementById("region");
let requestId = 0;

async function loadPlaces() {
  const current = ++requestId;
  const code = region.value;
  const name = region.options[region.selectedIndex].text;
  const result = document.getElementById("result");
  result.innerHTML = "";
  const key = getKey("DATA_GO_KR_KEY");
  if (!key) {
    setState(result, "error", "플러스원 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다.");
    return;
  }
  setState(result, "loading", name + " 관광지를 불러오는 중입니다.");
  try {
    const url = "https://apis.data.go.kr/B551011/KorService2/areaBasedList2?serviceKey=" + key +
      "&MobileOS=WEB&MobileApp=MovieBoard&_type=json&numOfRows=10&pageNo=1&contentTypeId=12&lDongRegnCd=" + code;
    const data = await fetchJSON(url);
    // 빠르게 지역을 바꾼 경우 마지막 요청의 결과만 표시한다.
    if (current !== requestId) return;
    if (!data.response) throw new Error("관광 API 인증키와 응답을 확인해 주세요.");
    const header = data.response.header;
    if (header && Number(header.resultCode) !== 0) {
      throw new Error(header.resultMsg || "관광정보 응답 코드 " + header.resultCode);
    }
    const body = data.response.body;
    const items = body.items && body.items.item;
    const places = Array.isArray(items) ? items : items ? [items] : [];
    if (!places || !places.length) {
      setState(result, "empty", name + " 관광지 검색 결과가 없습니다.");
      return;
    }
    let html = "";
    for (const place of places) {
      if (place.lDongRegnCd && String(place.lDongRegnCd) !== code) continue;
      html += `<article><h2>${escapeHTML(place.title)}</h2><p>${escapeHTML(place.addr1 || "주소 정보 없음")}</p></article>`;
    }
    if (!html) {
      setState(result, "empty", name + "에 해당하는 관광지가 없습니다.");
      return;
    }
    result.innerHTML = html;
    setState(result, "done", "");
  } catch (err) {
    if (current !== requestId) return;
    setState(result, "error", name + " 관광지를 불러오지 못했습니다(" + err.message + ")");
  }
}
region.addEventListener("change", loadPlaces);
loadPlaces();
