# Re-gloss list, Phase 6 readiness

Source: `measure/runs/primary_injector_20261001/jr-green-p6-t64-approve-5-6-704175d2.log`, Diagnosis bank-6.

The vocabulary graph release `7ec4fa2` (2026-11-29) stopped mapping inflected forms to glossary roots and changed level assignments. The earlier graph maps `arms` to `arm` and `mixed` to `mix`; the current graph does not. Re-glossing may change a glossary word form or a passage word. Both changes carry Thai text. Daniel owns every Thai-bearing change. This list changes no package or Thai text.

| Book / package | Failing rule | Measured result | Cause and re-gloss note | Approval |
|---|---|---|---|---|
| bank-6 / b025 | `gloss-in-text` | 11 of 12; missing `arm` | Passage has `arms`; current graph no longer maps it to glossary root `arm`. A re-gloss may change the glossary form or passage word. | Approved under graph pin by commit `a5c48ff`. |
| bank-6 / b035 | `gloss-in-text` | 11 of 12; missing `mix` | Passage has `mixed`; current graph no longer maps it to glossary root `mix`. A re-gloss may change the glossary form or passage word. | Approved under graph pin by commit `a5c48ff`. |
| adventure-7.2 / l07 | `starters` | 94.0%; target at least 95% | Current level assignment changes the applicable level check. The graph release also changes level assignments. Any glossary or passage change carries Thai review risk. | Approved under graph pin by commit `396b915`. |
| adventure-7.2 / l14 | `gloss-in-text` | 11 of 12; missing `mix` | Passage has `mixed`; current graph no longer maps it to glossary root `mix`. A re-gloss may change the glossary form or passage word. | Approved under graph pin by commit `396b915`. |
| adventure-8.3 / l09 | `gloss-in-text`; `recycle-list` | 11 of 12; 6 of 7 | `mixed` fails glossary matching and the recycle-list check under the changed graph data. A re-gloss may change the glossary form or passage word. | Not approved; level 8 waits for Daniel. |
| bank-8 / b084 | `gloss-in-text` | 11 of 12; missing `mix` | Passage has `mixed`; current graph no longer maps it to glossary root `mix`. A re-gloss may change the glossary form or passage word. | Not approved; level 8 waits for Daniel. |
| bank-9 / b048 | `gloss-above` | 1; target 0; word `counter` | The current level assignment places `counter` above the allowed vocabulary level. A re-gloss may change the glossary word form or passage word, with Thai review required. | Not approved; level 9 waits for Daniel. |

Pin used for the readiness decision: revision `1e10cf9edb126397e4a60d49478f8dfb2c53799f`; SHA-256 `4fee1cd407d86dd6c959d107e325d4918acad17984b1f23c312f76059dca3f8c`. The diagnosis reports that all seven pass under this pin and fail at least one current-graph check. The first four packages were approved under the pin; the other three remain unapproved pending Daniel's level 8 or 9 decision.
