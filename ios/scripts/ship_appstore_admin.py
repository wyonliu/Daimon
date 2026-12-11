#!/usr/bin/env python3
"""
Daimon iOS 1.1 (Build 19) + 9 StoreKit 2 Products — 1-Command App Store Connect Full Pricing, Availability & Review Submission.
"""
import os, re, glob, time, json, base64, hashlib, subprocess, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

ISSUER_ID = os.environ.get("ASC_ISSUER_ID", "8a63e75d-3d69-469f-9f90-673564ac33bc")
API_ROOT = "https://" + "api.appstoreconnect.apple.com"
SITE = "https://" + "daimon.quest"

APP_ID = "6833401319"
VER_ID = "87e177b9-b207-4f56-9f9a-04cb9153e8ee"
BUILD_19_ID = "d0a7d82c-8123-4efe-9cb6-5cc8e646ab95"
VER_LOC_ZH = "625b81b3-fd67-4fac-9887-94c9223d1371"
INFO_ID = "00032adf-52e8-48fb-b3b6-d22319f76fc1"
INFO_LOC_ZH = "47da95fc-b2a9-4ca1-8ac7-bf87e0369e49"
SUB_GROUP_ID = "22688573"

SUBS = [
    {
        "id": "6845616374",
        "productId": "quest.daimon.sub.sanctuary.monthly",
        "period": "ONE_MONTH",
        "level": 2,
        "usd": "7.99",
        "zhName": "Daimon 聖殿月卡",
        "zhDesc": "無限守護靈中西合參推演、80 年大運流年與心願聖殿。",
        "enName": "Daimon Sanctuary Monthly",
        "enDesc": "Unlimited Guardian synthesis, 80-year timeline & Vow Sanctuary.",
        "note": "Monthly auto-renewable subscription unlocking unlimited Guardian synthesis, 80-year timeline, Vow Sanctuary vault & Period-9 compass.",
    },
    {
        "id": "6845616391",
        "productId": "quest.daimon.sub.sanctuary.yearly",
        "period": "ONE_YEAR",
        "level": 1,
        "usd": "59.99",
        "zhName": "Daimon 聖殿年卡",
        "zhDesc": "全年四季擇時陪伴、解鎖全站專卷、心願聖殿與鎖屏小組件。",
        "enName": "Daimon Sanctuary Annual",
        "enDesc": "Full-year timing sanctuary, all dossiers, Vow vault & widgets.",
        "note": "Annual auto-renewable subscription unlocking unlimited synthesis, all single dossiers, Vow Sanctuary vault & Lock Screen widgets.",
    },
]

IAPS = [
    {
        "id": "6845616529",
        "productId": "quest.daimon.unlock.bond.deep",
        "usd": "3.99",
        "zhName": "雙人羈絆深度破局報告",
        "zhDesc": "單次解鎖雙人暗面雷區、冷戰破局錦囊與十年大運同頻。",
        "enName": "Dual Bond Deep Dossier",
        "enDesc": "Unlock hidden friction minefields, repair script & decade sync.",
        "note": "One-time unlock of Dual Bond Deep Dossier inside the Bond tab.",
    },
    {
        "id": "6845616543",
        "productId": "quest.daimon.unlock.chat.pack",
        "usd": "4.99",
        "zhName": "守護靈 30 輪深度暢聊包",
        "zhDesc": "單次解鎖 30 輪無限制中西合參深度追問額度。",
        "enName": "30-Turn Deep Session Pack",
        "enDesc": "One-time unlock of 30 deep East-West Guardian synthesis turns.",
        "note": "One-time unlock of +30 deep Guardian synthesis turns.",
    },
    {
        "id": "6845616490",
        "productId": "quest.daimon.unlock.relationship.crossroads",
        "usd": "4.99",
        "zhName": "關係進退決斷專案",
        "zhDesc": "單次解鎖夫妻宮流年引動診斷與 14 天三道進退試金石。",
        "enName": "Stay-or-Go Crossroads Dossier",
        "enDesc": "Spouse-palace transit audit and 3 14-day litmus tests.",
        "note": "One-time unlock of Relationship Stay-or-Go Crossroads Dossier inside Studio.",
    },
    {
        "id": "6845616654",
        "productId": "quest.daimon.unlock.annual.pivot",
        "usd": "5.99",
        "zhName": "流年大運關鍵轉折專刊",
        "zhDesc": "單次解鎖本年十二流月攻守節奏表與大運換檔避坑指南。",
        "enName": "Annual Turning-Point Dossier",
        "enDesc": "12-month strike/conserve calendar and luck-pillar briefing.",
        "note": "One-time unlock of Annual Turning-Point 12-month dossier.",
    },
    {
        "id": "6845616493",
        "productId": "quest.daimon.unlock.career.pivot",
        "usd": "6.99",
        "zhName": "Offer／跳槽／創業擇時專案",
        "zhDesc": "單次解鎖未來 6 個月推進窗口、談判籌碼與防守紅線。",
        "enName": "Career & Venture Timing",
        "enDesc": "6-month career/venture timing windows & negotiation leverage.",
        "note": "One-time unlock of Career & Venture Timing Dossier inside Studio.",
    },
    {
        "id": "6845616436",
        "productId": "quest.daimon.unlock.naming.atelier",
        "usd": "8.99",
        "zhName": "喜用神雙語賜名館全案",
        "zhDesc": "依本命喜用神定製古雅中文名、高管英文名與九運品牌名。",
        "enName": "Bilingual Naming Atelier",
        "enDesc": "Favorable-element Classical Chinese, English & brand naming.",
        "note": "One-time unlock of Bilingual Naming Atelier inside Studio.",
    },
    {
        "id": "6845616532",
        "productId": "quest.daimon.unlock.vow.atelier",
        "usd": "3.99",
        "zhName": "心願聖殿無限鑄符金庫",
        "zhDesc": "單次解鎖多願並行、五音環境聲場與本我言靈永久金庫。",
        "enName": "Vow Sanctuary Echo Vault",
        "enDesc": "Multi-vow casting, 5-element soundscapes & own-voice vault.",
        "note": "One-time unlock of Vow Sanctuary multi-vow & echo vault inside Vows tab.",
    },
]

def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()

def der_to_raw(der):
    idx = 2 if der[1] < 0x80 else 3
    rl = der[idx+1]
    r = der[idx+2:idx+2+rl].lstrip(b"\x00").rjust(32, b"\x00")
    idx += 2 + rl
    sl = der[idx+1]
    s = der[idx+2:idx+2+sl].lstrip(b"\x00").rjust(32, b"\x00")
    return r + s

def find_best_key():
    env_kid = os.environ.get("ASC_KEY_ID")
    env_path = os.environ.get("ASC_KEY_PATH")
    if env_kid and env_path and os.path.exists(env_path):
        return env_kid, env_path
    candidates = []
    folders = ["~/.appstoreconnect/private_keys"]
    if os.isatty(0):
        folders.insert(0, "~/Downloads")
    for folder in folders:
        for p in glob.glob(os.path.expanduser(f"{folder}/AuthKey*.p8")):
            m = re.search(r"AuthKey[_-]([A-Z0-9]{10})\.p8$", p)
            if m:
                kid = m.group(1)
                prio = 0 if kid != "D88D79V2J4" else 1
                candidates.append((prio, -os.path.getmtime(p), kid, p))
    if not candidates:
        raise RuntimeError("No AuthKey_*.p8 found in ~/.appstoreconnect/private_keys")
    candidates.sort()
    return candidates[0][2], candidates[0][3]

KID, KPATH = find_best_key()
print(f"Using ASC Key: {KID} ({KPATH})", flush=True)

def make_token():
    now = int(time.time())
    hdr = b64u(json.dumps({"alg": "ES256", "kid": KID, "typ": "JWT"}, separators=(",", ":")).encode())
    pay = b64u(json.dumps({"iss": ISSUER_ID, "iat": now - 10, "exp": now + 900, "aud": "appstoreconnect-v1"}, separators=(",", ":")).encode())
    der = subprocess.check_output(["openssl", "dgst", "-sha256", "-sign", KPATH], input=f"{hdr}.{pay}".encode())
    return f"{hdr}.{pay}.{b64u(der_to_raw(der))}"

TOK = make_token()

def api(method, path, payload=None):
    url = path if path.startswith("http") else f"{API_ROOT}{path}"
    data = json.dumps(payload).encode() if payload is not None else None
    headers = {"Authorization": f"Bearer {TOK}", "Content-Type": "application/json"}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        raw = urllib.request.urlopen(req, timeout=30).read().decode()
        return 200, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode()[:2500]
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"raw": raw}

def find_price_point_paginated(first_path, target_usd):
    next_url = first_path
    while next_url:
        c, res = api("GET", next_url)
        if c != 200 or not isinstance(res, dict):
            break
        for x in res.get("data", []):
            if x.get("attributes", {}).get("customerPrice") == target_usd:
                return x["id"]
        next_url = res.get("links", {}).get("next")
    return None

def prepare_valid_ios_review_png():
    """Creates a guaranteed 1284x2778 pure-RGB (no alpha) iPhone screenshot accepted by IAP/Subscription review."""
    raw_dl = "/tmp/daimon_real_app_shot.png"
    jpg = "/tmp/daimon_iap_1284x2778.jpg"
    png = "/tmp/daimon_iap_1284x2778.png"
    # Try fetching our existing approved iPhone screenshot from Version 1.1 first
    _, ss_res = api("GET", f"/v1/appStoreVersionLocalizations/{VER_LOC_ZH}/appScreenshotSets?include=appScreenshots")
    dl_ok = False
    for inc in (ss_res.get("included", []) if isinstance(ss_res, dict) else []):
        if inc.get("type") == "appScreenshots":
            ia = inc.get("attributes", {}).get("imageAsset") or {}
            turl = ia.get("templateUrl")
            w, h = ia.get("width"), ia.get("height")
            if turl and w and h and h > w:
                real_url = turl.replace("{w}", str(w)).replace("{h}", str(h)).replace("{f}", "png")
                try:
                    raw = urllib.request.urlopen(real_url, timeout=20).read()
                    open(raw_dl, "wb").write(raw)
                    dl_ok = True
                    break
                except Exception:
                    pass
    if not dl_ok:
        for cand in [
            "/Users/wyon/ai/runs/daimon/growth-kit/xhs-poster-27-vow-sanctuary.png",
            "/Users/wyon/ai/runs/daimon/growth-kit/xhs-poster-35-2027-east-west-12signs.png",
        ]:
            if os.path.exists(cand):
                raw_dl = cand
                dl_ok = True
                break
    if not dl_ok:
        return None
    # Flatten alpha via JPEG and resize strictly to 1284x2778 (Apple 6.5" iPhone standard IAP review screenshot)
    subprocess.run(["sips", "-s", "format", "jpeg", raw_dl, "--out", jpg], check=True, capture_output=True)
    subprocess.run(["sips", "-z", "2778", "1284", "-s", "format", "png", jpg, "--out", png], check=True, capture_output=True)
    return png

def upload_review_asset(create_path, get_existing_path, rel_key, rel_type, parent_id, png_path):
    if not png_path or not os.path.exists(png_path):
        return
    c_ex, ex = api("GET", get_existing_path)
    if c_ex == 200 and isinstance(ex, dict) and ex.get("data"):
        st = ex["data"].get("attributes", {}).get("assetDeliveryState", {}).get("state")
        if st == "COMPLETE":
            return
        old_id = ex["data"].get("id")
        if old_id:
            api("DELETE", f"{create_path}/{old_id}")
    raw_bytes = open(png_path, "rb").read()
    md5_hex = hashlib.md5(raw_bytes).hexdigest()
    code, res = api("POST", create_path, {
        "data": {
            "type": create_path.split("/")[-1],
            "attributes": {"fileName": "daimon_iap_1284x2778.png", "fileSize": len(raw_bytes)},
            "relationships": {rel_key: {"data": {"type": rel_type, "id": parent_id}}}
        }
    })
    if code != 200:
        print(f"  [warn] screenshot create {parent_id}: {code}", str(res)[:300], flush=True)
        return
    shot_id = res["data"]["id"]
    for op in res["data"]["attributes"].get("uploadOperations", []):
        chunk = raw_bytes[op["offset"]:op["offset"] + op["length"]]
        hdrs = {h["name"]: h["value"] for h in op["requestHeaders"]}
        ureq = urllib.request.Request(op["url"], data=chunk, headers=hdrs, method=op["method"])
        urllib.request.urlopen(ureq, timeout=30).read()
    c_fin, r_fin = api("PATCH", f"{create_path}/{shot_id}", {
        "data": {
            "type": create_path.split("/")[-1],
            "id": shot_id,
            "attributes": {"uploaded": True, "sourceFileChecksum": md5_hex}
        }
    })
    if c_fin != 200:
        print(f"  [warn] screenshot commit {parent_id}: {c_fin}", str(r_fin)[:300], flush=True)

def configure_age_rating():
    _, cur = api("GET", f"/v1/appInfos/{INFO_ID}/ageRatingDeclaration")
    cur_attrs = cur.get("data", {}).get("attributes", {}) if isinstance(cur, dict) else {}
    enum_fields = {
        "alcoholTobaccoOrDrugUseOrReferences", "contests", "gamblingSimulated",
        "gunsOrOtherWeapons", "medicalOrTreatmentInformation", "profanityOrCrudeHumor",
        "sexualContentGraphicAndNudity", "sexualContentOrNudity", "horrorOrFearThemes",
        "matureOrSuggestiveThemes", "violenceCartoonOrFantasy",
        "violenceRealisticProlongedGraphicOrSadistic", "violenceRealistic",
    }
    skip_fields = {
        "kidsAgeBand", "ageRatingOverride", "ageRatingOverrideV2",
        "koreaAgeRatingOverride", "gracRatingClassificationNumber", "developerAgeRatingInfoUrl",
    }
    attrs = {}
    for k in cur_attrs.keys():
        if k in skip_fields:
            continue
        attrs[k] = "NONE" if k in enum_fields else False
    attrs["kidsAgeBand"] = None

    for attempt in range(3):
        c, r = api("PATCH", f"/v1/ageRatingDeclarations/{INFO_ID}", {
            "data": {"type": "ageRatingDeclarations", "id": INFO_ID, "attributes": attrs}
        })
        if c == 200:
            print("3. Age Rating 4+: 200 OK", flush=True)
            return
        # Auto-correct any field expecting NONE instead of False or vice versa
        changed = False
        for err in (r.get("errors", []) if isinstance(r, dict) else []):
            ptr = err.get("source", {}).get("pointer", "")
            if ptr.startswith("/data/attributes/"):
                fld = ptr.split("/")[-1]
                if fld in attrs:
                    attrs[fld] = "NONE" if attrs[fld] is False else False
                    changed = True
                else:
                    attrs[fld] = False
                    changed = True
        if not changed:
            print("3. Age Rating error:", c, str(r)[:600], flush=True)
            return

def ensure_app_availability(all_territories):
    c_av, _ = api("GET", f"/v1/apps/{APP_ID}/appAvailabilityV2")
    if c_av == 200:
        print("1c. AppAvailabilityV2 already exists: 200", flush=True)
        return
    inc = []
    rel_refs = []
    for i, t in enumerate(all_territories):
        tid = t["id"]
        lid = "${ta_" + str(i) + "}"
        rel_refs.append({"type": "territoryAvailabilities", "id": lid})
        inc.append({
            "type": "territoryAvailabilities",
            "id": lid,
            "attributes": {"available": True, "preOrderEnabled": False},
            "relationships": {"territory": {"data": {"type": "territories", "id": tid}}},
        })
    c_cr, r_cr = api("POST", "/v2/appAvailabilities", {
        "data": {
            "type": "appAvailabilities",
            "attributes": {"availableInNewTerritories": True},
            "relationships": {
                "app": {"data": {"type": "apps", "id": APP_ID}},
                "territoryAvailabilities": {"data": rel_refs},
            },
        },
        "included": inc,
    })
    print("1c. Create AppAvailabilityV2:", c_cr, "" if c_cr == 200 else str(r_cr)[:400], flush=True)

def main():
    c, _ = api("PATCH", f"/v1/appStoreVersions/{VER_ID}/relationships/build", {
        "data": {"type": "builds", "id": BUILD_19_ID}
    })
    print("1. Attach Build 19:", c, flush=True)

    print("1b. Content Rights:", api("PATCH", f"/v1/apps/{APP_ID}", {
        "data": {
            "type": "apps",
            "id": APP_ID,
            "attributes": {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"},
        }
    })[0], flush=True)

    _, terr_res = api("GET", "/v1/territories?limit=200")
    all_territories = [{"type": "territories", "id": x["id"]} for x in terr_res.get("data", [])]
    print(f"Loaded {len(all_territories)} territories.", flush=True)

    ensure_app_availability(all_territories)

    print("2. Categories:", api("PATCH", f"/v1/appInfos/{INFO_ID}", {
        "data": {
            "type": "appInfos",
            "id": INFO_ID,
            "relationships": {
                "primaryCategory": {"data": {"type": "appCategories", "id": "LIFESTYLE"}},
                "secondaryCategory": {"data": {"type": "appCategories", "id": "REFERENCE"}},
            }
        }
    })[0], flush=True)

    configure_age_rating()

    print("4. AppInfo zh-Hant:", api("PATCH", f"/v1/appInfoLocalizations/{INFO_LOC_ZH}", {
        "data": {
            "type": "appInfoLocalizations",
            "id": INFO_LOC_ZH,
            "attributes": {
                "name": "Daimon",
                "subtitle": "真太陽時八字星盤 · 心願聖殿與羅盤",
                "privacyPolicyUrl": f"{SITE}/privacy",
            }
        }
    })[0], flush=True)

    print("5. Version Copyright & Auto-Release:", api("PATCH", f"/v1/appStoreVersions/{VER_ID}", {
        "data": {
            "type": "appStoreVersions",
            "id": VER_ID,
            "attributes": {"copyright": "2026 DeepBean Limited", "releaseType": "AFTER_APPROVAL"},
        }
    })[0], flush=True)

    desc_zh = (
        "Daimon 融合西方古典星盤心理結構與東方真太陽時四柱八字擇時智慧：西盤看清你是誰，東盤鎖定何時出擊。\n\n"
        "• 真太陽時精準排盤：全球城市經緯度、均時差與歷史夏令時校準，支援誠實三柱模式。\n"
        "• 心願聖殿 · 迴響：WOOP 三問立願、本命喜用五音程序化環境聲場、30 日天時吉時與本機私密本我言靈錄音。\n"
        "• 今日氣機、80 年大運時間軸、四模式雙人合盤、九紫離火運實景羅盤與鎖屏靈籤小組件。\n\n"
        f"隱私政策：{SITE}/privacy\n使用條款（EULA）：{SITE}/terms"
    )
    # Note: omit whatsNew on initial App Store submission (whatsNew causes 409 on first release)
    c_vl, r_vl = api("PATCH", f"/v1/appStoreVersionLocalizations/{VER_LOC_ZH}", {
        "data": {
            "type": "appStoreVersionLocalizations",
            "id": VER_LOC_ZH,
            "attributes": {
                "description": desc_zh,
                "keywords": "真太陽時,八字,星盤,許願,顯化,合盤,擇吉,冥想,五音,羅盤",
                "promotionalText": "全新上線「心願聖殿 · 迴響」：五音環境聲場與真太陽時 30 日天時吉時。",
                "marketingUrl": SITE,
                "supportUrl": SITE,
            }
        }
    })
    print("6. Version Localization zh-Hant:", c_vl, "" if c_vl == 200 else str(r_vl)[:400], flush=True)

    # Upload 1284x2778 RGB review screenshots + paginated pricing for Yearly + all 9 products
    png = prepare_valid_ios_review_png()
    print("Prepared 1284x2778 RGB review screenshot:", png, flush=True)

    for s in SUBS:
        _, ex_prices = api("GET", f"/v1/subscriptions/{s['id']}/prices?limit=5")
        if not ex_prices.get("data"):
            pp_id = find_price_point_paginated(f"/v1/subscriptions/{s['id']}/pricePoints?filter[territory]=USA&limit=200", s["usd"])
            print(f"  Found USA pricePoint for {s['productId']} (${s['usd']}): {pp_id}", flush=True)
            if pp_id:
                _, eq_res = api("GET", f"/v1/subscriptionPricePoints/{pp_id}/equalizations?limit=200")
                all_pp_ids = [pp_id] + [x["id"] for x in eq_res.get("data", [])]
                def _post_price(pid, sid=s["id"]):
                    return api("POST", "/v1/subscriptionPrices", {
                        "data": {
                            "type": "subscriptionPrices",
                            "attributes": {"startDate": None, "preserveCurrentPrice": False},
                            "relationships": {
                                "subscription": {"data": {"type": "subscriptions", "id": sid}},
                                "subscriptionPricePoint": {"data": {"type": "subscriptionPricePoints", "id": pid}},
                            }
                        }
                    })[0]
                with ThreadPoolExecutor(max_workers=12) as pool:
                    codes = list(pool.map(_post_price, all_pp_ids))
                print(f"  -> {s['productId']} equalized prices ({len(all_pp_ids)}): ok={codes.count(200)} 409={codes.count(409)}", flush=True)

        upload_review_asset(
            "/v1/subscriptionAppStoreReviewScreenshots",
            f"/v1/subscriptions/{s['id']}/appStoreReviewScreenshot",
            "subscription", "subscriptions", s["id"], png
        )

    for item in IAPS:
        _, ex_sched = api("GET", f"/v2/inAppPurchases/{item['id']}/iapPriceSchedule")
        if not ex_sched.get("data"):
            pp_id = find_price_point_paginated(f"/v2/inAppPurchases/{item['id']}/pricePoints?filter[territory]=USA&limit=200", item["usd"])
            if pp_id:
                api("POST", "/v1/inAppPurchasePriceSchedules", {
                    "data": {
                        "type": "inAppPurchasePriceSchedules",
                        "relationships": {
                            "inAppPurchase": {"data": {"type": "inAppPurchases", "id": item["id"]}},
                            "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
                            "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": "${price1}"}]},
                        }
                    },
                    "included": [{
                        "type": "inAppPurchasePrices",
                        "id": "${price1}",
                        "attributes": {"startDate": None},
                        "relationships": {
                            "inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": item["id"]}},
                            "inAppPurchasePricePoint": {"data": {"type": "inAppPurchasePricePoints", "id": pp_id}},
                        }
                    }]
                })
        upload_review_asset(
            "/v1/inAppPurchaseAppStoreReviewScreenshots",
            f"/v2/inAppPurchases/{item['id']}/appStoreReviewScreenshot",
            "inAppPurchaseV2", "inAppPurchases", item["id"], png
        )

    # Wait up to 20s for Apple screenshot virus-scan/dimension processing to flip to COMPLETE -> READY_TO_SUBMIT
    for wait_round in range(5):
        time.sleep(4)
        pending = 0
        for s in SUBS:
            _, sc = api("GET", f"/v1/subscriptions/{s['id']}")
            st = sc.get("data", {}).get("attributes", {}).get("state")
            if st == "MISSING_METADATA":
                pending += 1
        for item in IAPS:
            _, ic = api("GET", f"/v2/inAppPurchases/{item['id']}")
            st = ic.get("data", {}).get("attributes", {}).get("state")
            if st == "MISSING_METADATA":
                pending += 1
        print(f"  Asset processing check #{wait_round+1}: remaining MISSING_METADATA={pending}", flush=True)
        if pending == 0:
            break

    for s in SUBS:
        _, sc = api("GET", f"/v1/subscriptions/{s['id']}?include=appStoreReviewScreenshot")
        st = sc.get("data", {}).get("attributes", {}).get("state")
        inc_st = [x.get("attributes", {}).get("assetDeliveryState") for x in sc.get("included", [])]
        print("SUB STATE:", s["productId"], st, inc_st, flush=True)
    for item in IAPS:
        _, ic = api("GET", f"/v2/inAppPurchases/{item['id']}?include=appStoreReviewScreenshot")
        st = ic.get("data", {}).get("attributes", {}).get("state")
        inc_st = [x.get("attributes", {}).get("assetDeliveryState") for x in ic.get("included", [])]
        print("IAP STATE:", item["productId"], st, inc_st, flush=True)

    # 10. Reuse existing READY_FOR_REVIEW submission or create one, attach Version 1.1 + all 9 products, and submit!
    sub_id = None
    _, ex_subs = api("GET", f"/v1/apps/{APP_ID}/reviewSubmissions?filter[platform]=IOS")
    for cand in (ex_subs.get("data", []) if isinstance(ex_subs, dict) else []):
        if cand.get("attributes", {}).get("state") in ("READY_FOR_REVIEW", "UNRESOLVED_ISSUES"):
            sub_id = cand["id"]
            break
    if not sub_id:
        _, res_sub = api("POST", "/v1/reviewSubmissions", {
            "data": {
                "type": "reviewSubmissions",
                "attributes": {"platform": "IOS"},
                "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}
            }
        })
        sub_id = res_sub.get("data", {}).get("id") if isinstance(res_sub, dict) else None
    print("10. Using ReviewSubmission ID:", sub_id, flush=True)

    if sub_id:
        c_v, r_v = api("POST", "/v1/reviewSubmissionItems", {
            "data": {
                "type": "reviewSubmissionItems",
                "relationships": {
                    "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub_id}},
                    "appStoreVersion": {"data": {"type": "appStoreVersions", "id": VER_ID}},
                }
            }
        })
        print("11a. Attach Version 1.1:", c_v, "" if c_v == 200 else str(r_v)[:1000], flush=True)

        # Also try attaching Subscriptions & IAPs either via reviewSubmissionItems or standalone submissions
        for s in SUBS:
            c_si, r_si = api("POST", "/v1/subscriptionSubmissions", {
                "data": {"type": "subscriptionSubmissions", "relationships": {"subscription": {"data": {"type": "subscriptions", "id": s["id"]}}}}
            })
            print(f"  SubSubmission {s['productId']}: {c_si}", "" if c_si == 200 else str(r_si)[:260], flush=True)

        for item in IAPS:
            c_ii, r_ii = api("POST", "/v1/inAppPurchaseSubmissions", {
                "data": {"type": "inAppPurchaseSubmissions", "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": item["id"]}}}}
            })
            print(f"  IAPSubmission {item['productId']}: {c_ii}", "" if c_ii == 200 else str(r_ii)[:260], flush=True)

        c_go, r_go = api("PATCH", f"/v1/reviewSubmissions/{sub_id}", {
            "data": {"type": "reviewSubmissions", "id": sub_id, "attributes": {"submitted": True}}
        })
        print("12. FINAL SUBMIT TO APP REVIEW:", c_go, str(r_go)[:1000], flush=True)

    _, v_final = api("GET", f"/v1/appStoreVersions/{VER_ID}")
    print("FINAL VERSION 1.1 STATE:", v_final.get("data", {}).get("attributes", {}).get("appStoreState"), flush=True)

if __name__ == "__main__":
    main()
