#!/usr/bin/env python3
"""
Daimon iOS 1.1 (Build 19) + 9 StoreKit 2 Products — 1-Command App Store Connect Full Pricing, Availability & Review Submission.
Requires an App Store Connect API Key (.p8) with Role = Admin or App Manager placed in:
  ~/Downloads/AuthKey_<KEY_ID>.p8  OR  ~/Desktop/AuthKey_<KEY_ID>.p8  OR  ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8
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
        raise RuntimeError("No AuthKey_*.p8 found in ~/Downloads, ~/Desktop, or ~/.appstoreconnect/private_keys")
    candidates.sort()
    return candidates[0][2], candidates[0][3]

KID, KPATH = find_best_key()
print(f"Using ASC Key: {KID} ({KPATH})")

def make_token():
    now = int(time.time())
    hdr = b64u(json.dumps({"alg": "ES256", "kid": KID, "typ": "JWT"}, separators=(",", ":")).encode())
    pay = b64u(json.dumps({"iss": ISSUER_ID, "iat": now - 10, "exp": now + 900, "aud": "appstoreconnect-v1"}, separators=(",", ":")).encode())
    der = subprocess.check_output(["openssl", "dgst", "-sha256", "-sign", KPATH], input=f"{hdr}.{pay}".encode())
    return f"{hdr}.{pay}.{b64u(der_to_raw(der))}"

TOK = make_token()

def api(method, path, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    headers = {"Authorization": f"Bearer {TOK}", "Content-Type": "application/json"}
    req = urllib.request.Request(f"{API_ROOT}{path}", data=data, headers=headers, method=method)
    try:
        raw = urllib.request.urlopen(req, timeout=30).read().decode()
        return 200, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode()[:1200]
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"raw": raw}

def upload_review_asset(create_path, rel_key, rel_type, parent_id, png_path):
    if not png_path or not os.path.exists(png_path):
        return
    raw_bytes = open(png_path, "rb").read()
    md5_hex = hashlib.md5(raw_bytes).hexdigest()
    code, res = api("POST", create_path, {
        "data": {
            "type": create_path.split("/")[-1],
            "attributes": {"fileName": os.path.basename(png_path), "fileSize": len(raw_bytes)},
            "relationships": {rel_key: {"data": {"type": rel_type, "id": parent_id}}}
        }
    })
    if code != 200:
        return
    shot_id = res["data"]["id"]
    for op in res["data"]["attributes"].get("uploadOperations", []):
        chunk = raw_bytes[op["offset"]:op["offset"] + op["length"]]
        hdrs = {h["name"]: h["value"] for h in op["requestHeaders"]}
        ureq = urllib.request.Request(op["url"], data=chunk, headers=hdrs, method=op["method"])
        urllib.request.urlopen(ureq, timeout=30).read()
    api("PATCH", f"{create_path}/{shot_id}", {
        "data": {
            "type": create_path.split("/")[-1],
            "id": shot_id,
            "attributes": {"uploaded": True, "sourceFileChecksum": md5_hex}
        }
    })

def pick_review_png():
    for cand in [
        "/Users/wyon/ai/runs/daimon/growth-kit/xhs-poster-27-vow-sanctuary.png",
        "/Users/wyon/am/git/daimon/web/public/og-card.png",
    ]:
        if os.path.exists(cand):
            return cand
    return None

def main():
    # 1. Attach Build 19 & Version Metadata
    c, _ = api("PATCH", f"/v1/appStoreVersions/{VER_ID}/relationships/build", {
        "data": {"type": "builds", "id": BUILD_19_ID}
    })
    print("1. Attach Build 19:", c)
    if c == 403:
        print("ERROR: Current key", KID, "is Developer-role only. Generate an Admin/App Manager .p8 key in App Store Connect -> Users and Access -> Integrations -> App Store Connect API, save to ~/Downloads, and re-run!")
        raise SystemExit(2)

    _, terr_res = api("GET", "/v1/territories?limit=200")
    all_territories = [{"type": "territories", "id": x["id"]} for x in terr_res.get("data", [])]
    print(f"Loaded {len(all_territories)} territories for global availability.")

    print("2. Categories:", api("PATCH", f"/v1/appInfos/{INFO_ID}", {
        "data": {
            "type": "appInfos",
            "id": INFO_ID,
            "relationships": {
                "primaryCategory": {"data": {"type": "appCategories", "id": "LIFESTYLE"}},
                "secondaryCategory": {"data": {"type": "appCategories", "id": "REFERENCE"}},
            }
        }
    })[0])

    print("3. Age Rating 4+:", api("PATCH", f"/v1/ageRatingDeclarations/{INFO_ID}", {
        "data": {
            "type": "ageRatingDeclarations",
            "id": INFO_ID,
            "attributes": {
                "advertising": False, "alcoholTobaccoOrDrugUseOrReferences": "NONE", "contests": "NONE",
                "gambling": False, "gamblingSimulated": "NONE", "gunsOrOtherWeapons": "NONE",
                "healthOrWellnessTopics": False, "kidsAgeBand": None, "lootBox": False,
                "medicalOrTreatmentInformation": "NONE", "messagingAndChat": False, "parentalControls": False,
                "profanityOrCrudeHumor": "NONE", "ageAssurance": False, "sexualContentGraphicAndNudity": "NONE",
                "sexualContentOrNudity": "NONE", "horrorOrFearThemes": "NONE", "matureOrSuggestiveThemes": "NONE",
                "unrestrictedWebAccess": False, "userGeneratedContent": False, "violenceCartoonOrFantasy": "NONE",
                "violenceRealisticProlongedGraphicOrSadistic": "NONE", "violenceRealistic": "NONE",
            }
        }
    })[0])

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
    })[0])

    print("5. Version Copyright & Auto-Release:", api("PATCH", f"/v1/appStoreVersions/{VER_ID}", {
        "data": {
            "type": "appStoreVersions",
            "id": VER_ID,
            "attributes": {"copyright": "2026 DeepBean Limited", "releaseType": "AFTER_APPROVAL"},
        }
    })[0])

    desc_zh = (
        "Daimon 融合西方古典星盤心理結構與東方真太陽時四柱八字擇時智慧：西盤看清你是誰，東盤鎖定何時出擊。\n\n"
        "• 真太陽時精準排盤：全球城市經緯度、均時差與歷史夏令時校準，支援誠實三柱模式。\n"
        "• 心願聖殿 · 迴響：WOOP 三問立願、本命喜用五音程序化環境聲場、30 日天時吉時與本機私密本我言靈錄音。\n"
        "• 今日氣機、80 年大運時間軸、四模式雙人合盤、九紫離火運實景羅盤與鎖屏靈籤小組件。\n\n"
        f"隱私政策：{SITE}/privacy\n使用條款（EULA）：{SITE}/terms"
    )
    print("6. Version Localization zh-Hant:", api("PATCH", f"/v1/appStoreVersionLocalizations/{VER_LOC_ZH}", {
        "data": {
            "type": "appStoreVersionLocalizations",
            "id": VER_LOC_ZH,
            "attributes": {
                "description": desc_zh,
                "keywords": "真太陽時,八字,星盤,許願,顯化,合盤,擇吉,冥想,五音,羅盤",
                "promotionalText": "全新上線「心願聖殿 · 迴響」：五音環境聲場與真太陽時 30 日天時吉時。",
                "whatsNew": "• 全新「心願聖殿 · 迴響」五音聲場與本我言靈\n• 升級真太陽時雙盤、80 年大運與九運羅盤\n• 新增雲端推演獨立隱私開關與本機資料一鍵清除",
                "marketingUrl": SITE,
                "supportUrl": SITE,
            }
        }
    })[0])

    _, sib = api("GET", "/v1/appStoreReviewDetails/af75c22d-1841-484e-aa4f-9a1b10f20148")
    sa = sib.get("data", {}).get("attributes", {}) if isinstance(sib, dict) else {}
    rev_notes = (
        "Daimon 1.1 (Build 19) — DeepBean Limited\n"
        "1. Zero Sign-In Required: All core features work 100% locally on-device with no login.\n"
        "2. Cloud AI Consent (5.1.1(i)): Off by default; explicit opt-in toggle in Sanctuary tab + 1-tap Delete All Local Data.\n"
        "3. StoreKit 2 IAPs & Subscriptions: Restore Purchases available in Sanctuary tab."
    )
    rev_attrs = {
        "contactFirstName": sa.get("contactFirstName", "Huaiyang"),
        "contactLastName": sa.get("contactLastName", "Liu"),
        "contactPhone": sa.get("contactPhone", ""),
        "contactEmail": sa.get("contactEmail", ""),
        "demoAccountRequired": False,
        "notes": rev_notes,
    }
    _, ex_rev = api("GET", f"/v1/appStoreVersions/{VER_ID}/appStoreReviewDetail")
    if isinstance(ex_rev, dict) and ex_rev.get("data"):
        rid = ex_rev["data"]["id"]
        print("7. Review Detail PATCH:", api("PATCH", f"/v1/appStoreReviewDetails/{rid}", {
            "data": {"type": "appStoreReviewDetails", "id": rid, "attributes": rev_attrs}
        })[0])
    else:
        print("7. Review Detail POST:", api("POST", "/v1/appStoreReviewDetails", {
            "data": {
                "type": "appStoreReviewDetails",
                "attributes": rev_attrs,
                "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": VER_ID}}}
            }
        })[0])

    # 8. Configure Subscription Group + 2 Subscriptions (Availability + 175 Global Equalized Prices + Screenshots)
    png = pick_review_png()
    for loc, gname in [("zh-Hant", "Daimon 聖殿陪伴方案"), ("en-US", "Daimon Sanctuary")]:
        api("POST", "/v1/subscriptionGroupLocalizations", {
            "data": {
                "type": "subscriptionGroupLocalizations",
                "attributes": {"name": gname, "customAppName": "Daimon", "locale": loc},
                "relationships": {"subscriptionGroup": {"data": {"type": "subscriptionGroups", "id": SUB_GROUP_ID}}}
            }
        })

    for s in SUBS:
        api("PATCH", f"/v1/subscriptions/{s['id']}", {
            "data": {
                "type": "subscriptions",
                "id": s["id"],
                "attributes": {
                    "subscriptionPeriod": s["period"],
                    "familySharable": True,
                    "groupLevel": s["level"],
                    "reviewNote": s["note"],
                }
            }
        })
        for loc, nm, ds in [("zh-Hant", s["zhName"], s["zhDesc"]), ("en-US", s["enName"], s["enDesc"])]:
            api("POST", "/v1/subscriptionLocalizations", {
                "data": {
                    "type": "subscriptionLocalizations",
                    "attributes": {"name": nm, "description": ds, "locale": loc},
                    "relationships": {"subscription": {"data": {"type": "subscriptions", "id": s["id"]}}}
                }
            })
        if all_territories:
            api("POST", "/v1/subscriptionAvailabilities", {
                "data": {
                    "type": "subscriptionAvailabilities",
                    "attributes": {"availableInNewTerritories": True},
                    "relationships": {
                        "subscription": {"data": {"type": "subscriptions", "id": s["id"]}},
                        "availableTerritories": {"data": all_territories},
                    }
                }
            })
        _, pps = api("GET", f"/v1/subscriptions/{s['id']}/pricePoints?filter[territory]=USA&limit=200")
        pp_id = next((x["id"] for x in pps.get("data", []) if x["attributes"].get("customerPrice") == s["usd"]), None)
        if pp_id:
            _, eq_res = api("GET", f"/v1/subscriptionPricePoints/{pp_id}/equalizations?limit=200")
            all_pp_ids = [pp_id] + [x["id"] for x in eq_res.get("data", [])]
            for pid in all_pp_ids:
                api("POST", "/v1/subscriptionPrices", {
                    "data": {
                        "type": "subscriptionPrices",
                        "attributes": {"startDate": None, "preserveCurrentPrice": False},
                        "relationships": {
                            "subscription": {"data": {"type": "subscriptions", "id": s["id"]}},
                            "subscriptionPricePoint": {"data": {"type": "subscriptionPricePoints", "id": pid}},
                        }
                    }
                })
        upload_review_asset("/v1/subscriptionAppStoreReviewScreenshots", "subscription", "subscriptions", s["id"], png)
        api("POST", "/v1/subscriptionSubmissions", {
            "data": {
                "type": "subscriptionSubmissions",
                "relationships": {"subscription": {"data": {"type": "subscriptions", "id": s["id"]}}}
            }
        })
        _, s_chk = api("GET", f"/v1/subscriptions/{s['id']}")
        print("Configured Subscription:", s["productId"], "->", s_chk.get("data", {}).get("attributes", {}).get("state"))

    # 9. Configure 7 Non-Consumable IAPs (Availability + Global Price Schedule + Screenshots)
    for item in IAPS:
        api("PATCH", f"/v2/inAppPurchases/{item['id']}", {
            "data": {"type": "inAppPurchases", "id": item["id"], "attributes": {"reviewNote": item["note"]}}
        })
        for loc, nm, ds in [("zh-Hant", item["zhName"], item["zhDesc"]), ("en-US", item["enName"], item["enDesc"])]:
            api("POST", "/v1/inAppPurchaseLocalizations", {
                "data": {
                    "type": "inAppPurchaseLocalizations",
                    "attributes": {"name": nm, "description": ds, "locale": loc},
                    "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": item["id"]}}}
                }
            })
        if all_territories:
            api("POST", "/v1/inAppPurchaseAvailabilities", {
                "data": {
                    "type": "inAppPurchaseAvailabilities",
                    "attributes": {"availableInNewTerritories": True},
                    "relationships": {
                        "inAppPurchase": {"data": {"type": "inAppPurchases", "id": item["id"]}},
                        "availableTerritories": {"data": all_territories},
                    }
                }
            })
        _, pps = api("GET", f"/v2/inAppPurchases/{item['id']}/pricePoints?filter[territory]=USA&limit=200")
        pp_id = next((x["id"] for x in pps.get("data", []) if x["attributes"].get("customerPrice") == item["usd"]), None)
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
        upload_review_asset("/v1/inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", item["id"], png)
        api("POST", "/v1/inAppPurchaseSubmissions", {
            "data": {
                "type": "inAppPurchaseSubmissions",
                "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": item["id"]}}}
            }
        })
        _, i_chk = api("GET", f"/v2/inAppPurchases/{item['id']}")
        print("Configured IAP:", item["productId"], "->", i_chk.get("data", {}).get("attributes", {}).get("state"))

    # 10. Submit App Store Version 1.1 to App Review!
    c_sub, res_sub = api("POST", "/v1/reviewSubmissions", {
        "data": {
            "type": "reviewSubmissions",
            "attributes": {"platform": "IOS"},
            "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}
        }
    })
    print("10. Create ReviewSubmission:", c_sub)
    sub_id = res_sub.get("data", {}).get("id") if isinstance(res_sub, dict) else None
    if not sub_id:
        _, ex_subs = api("GET", f"/v1/apps/{APP_ID}/reviewSubmissions?filter[state]=READY_FOR_REVIEW")
        if isinstance(ex_subs, dict) and ex_subs.get("data"):
            sub_id = ex_subs["data"][0]["id"]
    if sub_id:
        c_item, res_item = api("POST", "/v1/reviewSubmissionItems", {
            "data": {
                "type": "reviewSubmissionItems",
                "relationships": {
                    "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub_id}},
                    "appStoreVersion": {"data": {"type": "appStoreVersions", "id": VER_ID}},
                }
            }
        })
        print("11. Add Version 1.1 to ReviewSubmission:", c_item, "OK" if c_item == 200 else res_item)
        c_go, res_go = api("PATCH", f"/v1/reviewSubmissions/{sub_id}", {
            "data": {"type": "reviewSubmissions", "id": sub_id, "attributes": {"submitted": True}}
        })
        print("12. FINAL SUBMIT TO APP REVIEW:", c_go, res_go)
    else:
        print("ReviewSubmission detail:", res_sub)

if __name__ == "__main__":
    main()
