# 13 — Acceptance Criteria (Given / When / Then)

Single English source (proposed policy, OI-22). Type: **S** success · **F** failure/validation · **E** exception/edge. Each scenario is the seed of a Test Case (`TC-<AC id>`). "Hidden" means not visible in list, map, search, dashboard or by direct address. Numeric performance values are measured on the documented test environment (NFR-PERF-04).

## F-01 Authentication & session
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-AUTH-01 | FR-AUTH-01 | S | Given an active user, when they log in with the correct username and password, then access is granted with their role's permissions. |
| AC-AUTH-02 | FR-AUTH-01, NFR-SEC-07 | F | Given a wrong password, when logging in, then a generic error is shown, no access is granted, and the failed attempt is logged. |
| AC-AUTH-03 | FR-AUTH-01, BR-19 | F | Given the correct password typed with different letter case, when logging in, then login is rejected. |
| AC-AUTH-04 | FR-AUTH-01, BR-19 | S | Given the username typed with different letter case and the correct password, when logging in, then login succeeds. |
| AC-AUTH-05 | FR-AUTH-01, BR-13 | E | Given a deactivated user with correct credentials, when logging in, then login is rejected with the same generic error. |
| AC-AUTH-06 | FR-AUTH-02 | S | Given a logged-in user, when they log out, then the session ends and any protected page/request requires login. |
| AC-AUTH-07 | FR-AUTH-03, BR-08 | F | Given no account, when requesting any sign-up page or endpoint, then none exists. |
| AC-AUTH-08 | FR-AUTH-04 | F | Given no session, when requesting any data endpoint or page, then the request is rejected and no data is returned. |
| AC-AUTH-09 | FR-AUTH-01 | E | Given an unknown username or a wrong password, when logging in, then the message does not reveal which one is wrong. |

## F-02 User management
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-USR-01 | FR-USR-01 | S | Given an Admin, when creating a user with unique username, password, role and display name, then the user can log in. |
| AC-USR-02 | FR-USR-01, BR-19 | F | Given user "Ali", when creating "ALI" or "ali", then creation is rejected as duplicate. |
| AC-USR-03 | BR-07 | F | Given a Viewer, when calling any user-management operation, then it is rejected server-side. |
| AC-USR-04 | FR-USR-02, FR-USR-07, BR-16 | S | Given a logged-in Viewer whose role is changed to Admin, when they send their next protected request, then the new role applies. |
| AC-USR-05 | FR-USR-03, FR-USR-07, BR-13, BR-16 | S | Given a logged-in user who is deactivated, when they send their next protected request, then it is rejected; the user record remains. |
| AC-USR-06 | FR-USR-03 | S | Given a deactivated user, when an Admin reactivates them, then they can log in again. |
| AC-USR-07 | BR-13 | F | Given any user, when looking for a delete operation (UI or API), then none exists. |
| AC-USR-08 | FR-USR-04 | S | Given an Admin resets a user's password, when the user logs in, then only the new password works. |
| AC-USR-09 | FR-USR-05, BR-14 | E | Given exactly two active Admins A and B who simultaneously deactivate each other, then at most one request succeeds and one Admin stays active. |
| AC-USR-10 | FR-USR-06, BR-15 | F | Given an Admin, when they deactivate their own account or change their own role, then it is rejected. |
| AC-USR-11 | FR-USR-05, BR-14 | S | Given one Admin, when creating a second Admin, then it succeeds. |
| AC-USR-12 | FR-USR-04 | F | Given any logged-in user, when looking for self password change or recovery, then none is offered. |

## F-03 Category management
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-CAT-01 | FR-CAT-01 | S | Given an Admin, when creating a category with Arabic and English names, then it is saved and listed. |
| AC-CAT-02 | FR-CAT-01 | F | Given a missing Arabic or English name, when saving, then it is rejected with a field error. |
| AC-CAT-03 | FR-CAT-04 | F | Given an existing Arabic name (or English name), when creating/editing another category with the same name in that language, then it is rejected. |
| AC-CAT-04 | FR-CAT-01 | S | Given a category with assets, when its name is edited, then assets show the new name. |
| AC-CAT-05 | FR-CAT-03, BR-04 | S | Given a category with no assets of any kind, when deleted with confirmation, then it is removed. |
| AC-CAT-06 | FR-CAT-03, BR-04 | F | Given a category used by an active asset, when deleting, then it is blocked with an explanatory message and nothing is reassigned. |
| AC-CAT-07 | FR-CAT-03, BR-04 | E | Given a category used only by soft-deleted assets, when deleting, then it is blocked and the message reveals nothing about the hidden assets. |
| AC-CAT-08 | BR-07 | F | Given a Viewer, when creating/editing/deleting a category, then it is rejected server-side. |
| AC-CAT-09 | FR-CAT-02 | S | Given the UI language is Arabic or English, when categories are shown, then the name in that language is displayed. |

## F-04 Asset registration
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-AST-01 | FR-AST-01, FR-AST-02, FR-AST-03, BR-01, BR-09 | S | Given valid name, category, status and location, when an Admin saves, then the asset is created with an auto-generated unique number and the registration date. |
| AC-AST-02 | FR-AST-01, BR-11 | F | Given any of name/category/status/location missing, when saving, then it is rejected with field errors and nothing is saved. |
| AC-AST-03 | FR-AST-10, BR-18 | F | Given a name of 100 characters it is accepted; given 101 it is rejected. |
| AC-AST-04 | FR-AST-10, BR-18 | F | Given notes of 1,000 characters they are accepted; given 1,001 they are rejected. |
| AC-AST-05 | FR-AST-10, BR-18 | F | Given a whitespace-only name, when saving, then it is rejected; given spaces around a valid name, then they are trimmed. |
| AC-AST-06 | FR-AST-01 | S | Given Arabic, English and mixed-language name/notes, when saved and read back, then the text is unchanged (no translation). |
| AC-AST-07 | FR-AST-09, BR-06 | F | Given a status other than the three allowed values, when saving, then it is rejected. |
| AC-AST-08 | FR-AST-02, BR-01 | E | Given a client-supplied asset number, when saving or editing, then it is ignored/rejected; numbers are never reused, even after soft deletion. |
| AC-AST-09 | FR-AST-03, BR-09, BR-17 | S | Given a created asset, then its registration date is system-set, not editable, and displayed as DD/MM/YYYY in Asia/Riyadh time. |
| AC-AST-10 | BR-07 | F | Given a Viewer, when creating an asset, then it is rejected server-side. |
| AC-AST-11 | FR-AST-01 | F | Given a non-existent category, when saving, then it is rejected. |

## F-05 Asset editing
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-EDT-01 | FR-AST-04 | S | Given an active asset, when an Admin edits name/category/status/location/image/notes, then changes are saved and the number and registration date are unchanged. |
| AC-EDT-02 | FR-AST-04, BR-11, BR-18 | F | Given invalid values (empty name, limits exceeded), when saving an edit, then it is rejected and the stored asset is unchanged. |
| AC-EDT-03 | FR-AST-04, BR-02 | E | Given a soft-deleted asset, when trying to edit it, then it is not found. |
| AC-EDT-04 | BR-07 | F | Given a Viewer, when editing an asset, then it is rejected server-side. |
| AC-EDT-05 | BR-06 | S | Given a status change, then only the current status is stored and no history is created or shown. |

## F-06 Asset image
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-IMG-01 | FR-AST-08, BR-05 | S | Given a JPG or PNG of ≤ 5 MB, when uploaded, then it is attached to the asset. |
| AC-IMG-02 | FR-AST-08, BR-05 | F | Given a file just above 5 MB, when uploading, then it is rejected with a clear message (a file at exactly 5 MB is accepted). |
| AC-IMG-03 | FR-AST-08, BR-05, NFR-SEC-04 | F | Given other types (GIF, PDF) or a non-image file renamed to .jpg, when uploading, then it is rejected. |
| AC-IMG-04 | FR-AST-08 | S | Given an asset with an image, when an Admin replaces or removes it, then the asset shows the new image or none. |
| AC-IMG-05 | FR-AST-08, BR-05 | F | Given an asset with an image, when adding a second image, then the first is replaced; never two images. |
| AC-IMG-06 | BR-05, BR-02 | E | Given a soft-deleted asset with an image, then the image is retained but not accessible to any user. |
| AC-IMG-07 | NFR-SEC-06 | F | Given no session, when requesting an image address, then access is rejected. |
| AC-IMG-08 | BR-07 | F | Given a Viewer, when uploading/replacing/removing an image, then it is rejected; the Viewer can see images. |

## F-07 Asset soft deletion
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-DEL-01 | FR-AST-05, BR-02 | S | Given an active asset, when an Admin confirms deletion, then it is hidden everywhere and dashboard counts drop by one. |
| AC-DEL-02 | FR-AST-05 | S | Given the confirmation dialog, when cancelled, then nothing changes. |
| AC-DEL-03 | BR-02 | E | Given a soft-deleted asset, when its address is opened directly, then it is not found. |
| AC-DEL-04 | BR-02, BR-03 | E | Given a soft-deleted asset within 10 m, when saving a nearby same-category asset, then no warning is raised for it. |
| AC-DEL-05 | BR-07 | F | Given a Viewer, when deleting an asset, then it is rejected server-side. |
| AC-DEL-06 | BR-02 | F | Given any user, when looking for restore of deleted assets, then no UI/API exists. |
| AC-DEL-07 | BR-01 | E | Given a deleted asset's number, when new assets are created, then that number is never reused. |

## F-08 Asset list, search & filters
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-LST-01 | FR-AST-06, BR-22 | S | Given many assets, when opening the list, then they appear newest registration first and are paginated. |
| AC-LST-02 | FR-AST-06, BR-20 | S | Given a name term (single word), when searching, then assets whose name contains it (partial) are returned. |
| AC-LST-03 | FR-AST-06, BR-20 | S | Given an asset number (or part of it), when searching, then matching assets are returned. |
| AC-LST-04 | FR-AST-06, BR-20 | F | Given a term that exists only in notes, when searching, then the asset is not returned. |
| AC-LST-05 | FR-AST-06, BR-20, NFR-I18N-03 | S | Given stored "أحمد" and "مدرسة", then queries "احمد" and "مدرسه" match them; diacritics and tatweel in the query are ignored. |
| AC-LST-06 | BR-20 | S | Given stored "Pole A1", when searching "pole a1", then it matches. |
| AC-LST-07 | BR-20, FE-13 | S | *Optional enhancement (FE-13, DEC-33) — not mandatory, not a gate criterion:* given a query with Arabic-Indic digits, when searching, then it matches the same Western-digit text and numbers. |
| AC-LST-08 | FR-AST-06, BR-21 | S | Given category, status and date-range filters plus text, when applied together, then results satisfy all of them (AND); date bounds are inclusive. |
| AC-LST-09 | BR-21 | F | Given "from" later than "to", when filtering, then a validation message is shown; with only one bound, the filter still works. |
| AC-LST-10 | FR-AST-06 | E | Given criteria matching nothing, then an empty-state message is shown without error. |
| AC-LST-11 | BR-20 | E | Given queries containing %, _, quotes, backslashes or regex symbols, then they are searched literally with no error. |
| AC-LST-12 | BR-02 | E | Given soft-deleted assets that match, then they are never returned. |
| AC-LST-13 | BR-22 | E | Given the last page or a page number beyond the range, then the last page / an empty page is shown gracefully. |
| AC-LST-14 | FR-MAP-05 | S | Given identical search and filters, then the list and the map show the same set of assets. |
| AC-LST-15 | NFR-PERF-03 | S | Given 10,000 assets on the documented environment, when searching/filtering, then results appear within 2 seconds. |

## F-09 Location selection & KSA validation
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-LOC-01 | FR-MAP-01 | S | Given the asset form, when an Admin picks a point on the map, then coordinates are captured and can be adjusted before saving. |
| AC-LOC-02 | FR-MAP-08, BR-10 | F | Given a point outside Saudi Arabia (e.g., Cairo), when saving, then it is rejected with a clear message. |
| AC-LOC-03 | FR-MAP-08, BR-10 | E | Given a point in the sea/near the border, then acceptance follows the boundary method defined in the Technical Specification. |
| AC-LOC-04 | FR-MAP-09 | S | Given GPS permission granted, when the Admin chooses "current location", then the point is proposed and remains adjustable. |
| AC-LOC-05 | FR-MAP-09 | E | Given GPS denied or unavailable, then registration continues with manual selection. |
| AC-LOC-06 | FR-MAP-09, FR-MAP-08 | F | Given a GPS location outside Saudi Arabia, when saving, then it is rejected like any other. |
| AC-LOC-07 | FR-MAP-09 | S | Given an Admin not at the site, when selecting a location manually, then it is accepted. |
| AC-LOC-08 | FR-MAP-01, BR-10 | F | Given no location, when saving, then it is rejected. |
| AC-LOC-09 | FR-MAP-07 | S | Given the map opens, then the default view covers Saudi Arabia. |

## F-10 Nearby-duplicate warning
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-PRX-01 | FR-MAP-06, BR-03 | S | Given an active same-category asset within 10 m, when saving a new asset, then a warning lists number, name and distance; "Continue" saves, "Cancel" returns. |
| AC-PRX-02 | FR-MAP-06, BR-03 | E | Given neighbors at exactly 10 m and just above 10 m, then the first warns and the second does not (distance method per Technical Specification). |
| AC-PRX-03 | BR-03 | S | Given a nearby asset of a different category, then no warning. |
| AC-PRX-04 | BR-03, BR-02 | S | Given a nearby soft-deleted same-category asset, then no warning. |
| AC-PRX-05 | FR-MAP-06, BR-03 | S | Given an edit that changes the location to within 10 m of another same-category asset, then a warning is shown and the edited asset itself is excluded. |
| AC-PRX-06 | FR-MAP-06, BR-03 | S | Given an edit that changes the category to one with a neighbor within 10 m, then a warning is shown. |
| AC-PRX-07 | BR-03 | S | Given an edit changing neither location nor category, then no proximity check is performed. |
| AC-PRX-08 | FR-MAP-06 | S | Given several neighbors, then all are listed. |
| AC-PRX-09 | FR-MAP-06 | S | Given the warning, when continuing, then no justification is requested and the asset is saved. |
| AC-PRX-10 | NFR-PERF-03 | S | Given 10,000 assets, then the proximity check completes within 1 second (proposed target). |

## F-11 Interactive map
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-MAP-01 | FR-MAP-02, BR-02 | S | Given active and deleted assets, when the map loads, then all active assets are shown and no deleted ones. |
| AC-MAP-02 | FR-MAP-03, NFR-UX-03 | S | Given assets of the three statuses, then each has a distinct color plus a second cue (icon/shape) and a legend explains them. |
| AC-MAP-03 | FR-MAP-04 | S | Given a marker, when selected, then number, name, category, status, notes, registration date and image are shown. |
| AC-MAP-04 | FR-MAP-04 | E | Given an asset without image or notes, then details show without broken elements. |
| AC-MAP-05 | FR-MAP-05 | S | Given search/filters applied, then only matching assets are shown on the map. |
| AC-MAP-06 | NFR-PERF-02 | S | Given 10,000 assets on the documented environment, then the page loads within 3 seconds and pan/zoom remain usable on a mid-range phone. |
| AC-MAP-07 | NFR-PERF-02 | E | Given dense overlapping markers, then any asset can still be selected. |

## F-12 Asset details
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-DTL-01 | FR-AST-07 | S | Given an active asset, when opened, then all eight data items are shown (image if present). |
| AC-DTL-02 | FR-AST-07, BR-07 | S | Given a Viewer, then details are visible but no edit/delete controls are offered. |
| AC-DTL-03 | FR-AST-07, BR-02 | E | Given a non-existent or soft-deleted asset, then a not-found result is shown. |

## F-13 Dashboard
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-DSH-01 | FR-DSH-01 | S | Given N active assets, then the total equals N. |
| AC-DSH-02 | FR-DSH-02 | S | Then counts per category sum to the total; categories with no assets show 0. |
| AC-DSH-03 | FR-DSH-03 | S | Then counts per status sum to the total. |
| AC-DSH-04 | FR-DSH-04 | S | Given creating or soft-deleting an asset, then counts update accordingly. |
| AC-DSH-05 | FR-DSH-01, BR-07 | S | Given a Viewer, then the dashboard is visible read-only. |
| AC-DSH-06 | FR-DSH-01 | E | Given no assets, then all counts show 0 without error. |

## F-14 Localization, RTL & responsive
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-I18N-01 | NFR-I18N-01 | S | Given a first visit, then the UI is Arabic/RTL; after switching, English/LTR; all labels, messages and validation texts are translated. |
| AC-I18N-02 | NFR-I18N-01, BR-17 | S | Then dates appear as DD/MM/YYYY (Gregorian, Asia/Riyadh) in both languages. |
| AC-I18N-03 | NFR-I18N-02 | S | Given mixed Arabic/Latin content, then it renders readably in both directions. |
| AC-I18N-04 | NFR-UX-01 | S | Then all features are usable on desktop and phone screens (touch-friendly map). |
| AC-I18N-05 | NFR-BRW-01 | S | Then the system works on the latest stable Chrome, Edge, Safari and Firefox. |
| AC-I18N-06 | NFR-UX-02 | S | Then registering an asset is done from one form/screen *(proposed)*. |

## F-15 Security, authorization & logging
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-SEC-01 | NFR-SEC-02, BR-07 | F | Given a Viewer calling each Admin operation directly (bypassing the UI), then every call is rejected. |
| AC-SEC-02 | NFR-SEC-01 | S | Then passwords are never stored or logged in plain text. |
| AC-SEC-03 | NFR-SEC-05 | S | Then all traffic is encrypted (HTTPS only). |
| AC-SEC-04 | NFR-SEC-07, BR-12 | S | Then logins, failures, admin actions and errors are logged without secrets, separate from business data. |
| AC-SEC-05 | NFR-SEC-03 | F | Given repeated failed logins, then protection behaves per the justified policy in the Technical Specification. |
| AC-SEC-06 | NFR-SEC-04 | F | Given script/markup or injection text in any input, then it is stored/displayed harmlessly. |

## F-16 Performance & scalability
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-PRF-01 | NFR-PERF-02 | S | Page load ≤ 3 s on the documented environment with 10,000 assets. |
| AC-PRF-02 | NFR-PERF-03 | S | Search/filter ≤ 2 s on the same environment. |
| AC-PRF-03 | NFR-PERF-04 | S | The test environment and conditions (data volume, device/network profile, concurrency) are documented with the results. |
| AC-PRF-04 | NFR-PERF-01, NFR-PERF-04 | S | A scalability study beyond 10,000 assets / 50 accounts is delivered; no hard cap exists in the design. |

## F-17 Test data
| ID | Refs | T | Scenario |
|---|---|---|---|
| AC-DAT-01 | NFR-DATA-02 | S | The dataset has 10,000 synthetic assets across ≥ 3 categories and all three statuses, in Saudi locations. |
| AC-DAT-02 | NFR-DATA-02 | S | It includes soft-deleted assets, near-duplicate pairs within 10 m, and Arabic, English and mixed-language names. |
| AC-DAT-03 | NFR-DATA-02 | S | It includes Admin and Viewer users; the first Admin is created by the secure method chosen in Engineering Planning. |
