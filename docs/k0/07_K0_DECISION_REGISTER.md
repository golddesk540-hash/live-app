# K0 / Document 07 — K0 Decision Register

> **Phase:** K0 — Master Product Definition & Brand Lock  
> **Document ID:** `K0-DOC-07`  
> **Date:** 1 December 2026  

---

## Open Decisions Blocking K0 Sign-Off & Downstream Phases

| Decision ID | Topic | Context & Verified Evidence | Options | Owner | Blocking Phase | Status |
|---|---|---|---|---|---|---|
| **`K0-DEC-01`** | **Wordmark Spelling (`Kigio Live` vs `Kigo LIVE`)** | Public written brand = **Kigio Live** (`kigolive.com`); attached `Kigo LIVE` emblem preserved verbatim as official icon graphic. | Option C locked | Product Owner | **K0, K1** | **APPROVED (`PASS`)** |
| **`K0-DEC-02`** | **Compact Square Brand Mark (`KL` vs Icon Asset)** | Replace `'PL'` (`PopoTopHeader`) & `'po.'` (`PoppoLogo`) with **`KL`** / embedded official squircle icon asset. | Option A/B locked | Product Owner | **K0, K1** | **APPROVED (`PASS`)** |
| **`K0-DEC-03`** | **App Icon Magenta/Pink vs Gate B2 Purple** | Attached icon keeps original emblem colors verbatim; all UI chrome strictly uses Purple Kit (`#7B2BFF` / `#F4F0FA`). | Option A locked | Product Owner | **K0, K1, K2** | **APPROVED (`PASS`)** |
| **`K0-DEC-04`** | **Vector / Transparent Logo Assets** | Clean transparent cutouts & Android adaptive layers derived strictly from attached JPG without altering logo artwork. | Option B locked | Product Owner | **K1** | **APPROVED (`PASS`)** |
| **`K0-DEC-05`** | **Android Package ID & Bundle ID (`com.popolive.app`)** | Retain `com.popolive.app` as internal technical identifier during cutover unless store listing requires change in K7. | Option A locked | Stakeholder | **K1 / K7** | **APPROVED (`PASS`)** |
| **`K0-DEC-06`** | **Formal Acceptance Gates Sign-Off (B1–B8)** | Formal sign-off on `K0-DOC-01`..`07`, Brand Kit, Purple Tokens, Responsive Matrix, 12-Walk Plan & Sprint Map (`"k0 ko pass kr dain"`, 1 Dec 2026). | Approved | Stakeholder | **K0** | **APPROVED (`PASS`)** |
| **`K0-DEC-07`** | **Huawei AppGallery & Direct APK Policy (Deferred to K7)** | `api_config.dart` currently sets `useHuaweiStore=false`, `useDirectApk=false`; `.apk` currently served at `kigolive.com/popo-live.apk`. | Signed `YES/NO` decisions in K7; rename public APK filename from `popo-live.apk` to Kigio naming in K1/K7 if Direct APK = `YES`. | Stakeholder | **K7** | **DEFERRED TO K7** |
