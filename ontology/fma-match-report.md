# VeraLex ↔ FMA match report (all 72 extensions)

_Draft for review — not yet wired into the ontology. Rows are ordered by ascending VERAID so they line up with `EXTENSIONS.md` and the ontology. `internal_id` is the internal node key; `veraid` is the citable identifier. Every FMA ID was verified to exist in the FMA arterial class set._

**Summary:** 33 exact + 2 synonym = **35 clean**, **24 proposed** (need sign-off), **13 no FMA match**.

| VERAID | Internal id | Concept | Match | FMA ID | FMA class | Note |
|---|---|---|---|---|---|---|
| VERAID0012 | SEG_RHA_ANT | RHA anterior sector | proposed | FMA:70441 | Anterior segmental hepatic artery | RHA anterior sector -> Anterior segmental hepatic artery |
| VERAID0013 | SEG_RHA_POST | RHA posterior sector | proposed | FMA:70444 | Posterior segmental hepatic artery | RHA posterior sector -> Posterior segmental hepatic artery |
| VERAID0014 | SEG_S5 | Segment V a. | proposed | FMA:70443 | Anterior inferior segmental hepatic artery | Couinaud V == anterior inferior |
| VERAID0015 | SEG_S8 | Segment VIII a. | proposed | FMA:70442 | Anterior superior segmental hepatic artery | Couinaud VIII == anterior superior |
| VERAID0016 | SEG_S6 | Segment VI a. | proposed | FMA:70446 | Posterior inferior segmental hepatic artery | Couinaud VI == posterior inferior |
| VERAID0017 | SEG_S7 | Segment VII a. | proposed | FMA:70445 | Posterior superior segmental hepatic artery | Couinaud VII == posterior superior |
| VERAID0018 | SEG_LHA_MED | Middle hepatic a. (MHA) | none | — | — | no 'middle hepatic artery' in FMA (MHA territory overlaps medial segmental / Seg IV) |
| VERAID0019 | SEG_LHA_LAT | LHA lateral branch | proposed | FMA:70451 | Lateral segmental hepatic artery | LHA lateral branch -> Lateral segmental hepatic artery |
| VERAID0020 | SEG_S4 | Segment IV a. | proposed | FMA:70448 | Medial segmental hepatic artery | Couinaud IV == medial (MHA territory) |
| VERAID0021 | SEG_S2 | Segment II a. | proposed | FMA:70452 | Lateral superior segmental hepatic artery | Couinaud II == lateral superior |
| VERAID0022 | SEG_S3 | Segment III a. | proposed | FMA:70453 | Lateral inferior segmental hepatic artery | Couinaud III == lateral inferior |
| VERAID0023 | SEG_S1 | Segment I a. (caudate) | proposed | FMA:77145 | Artery of caudate lobe | caudate == Artery of caudate lobe |
| VERAID0026 | PAN_SPDA_ANT | Ant. sup. pancreaticoduodenal | exact | FMA:14782 | Anterior superior pancreaticoduodenal artery |  |
| VERAID0027 | PAN_SPDA_POST | Post. sup. pancreaticoduodenal | exact | FMA:14784 | Posterior superior pancreaticoduodenal artery |  |
| VERAID0029 | SPL_GREAT_PAN | Great pancreatic a. (a. pancreatica magna) | exact | FMA:14792 | Great pancreatic artery |  |
| VERAID0030 | SPL_CAUD_PAN | Caudal pancreatic a. | exact | FMA:14793 | Caudal pancreatic artery |  |
| VERAID0031 | PAN_TRANSVERSE | Transverse pancreatic a. | proposed | FMA:14790 | Inferior pancreatic artery | transverse pancreatic a. == inferior pancreatic artery (anatomical synonymy) |
| VERAID0034 | SPL_POLAR | Splenic polar aa. | none | — | — | no 'polar artery of spleen' in FMA |
| VERAID0035 | SPL_TRAB | Trabecular aa. | none | — | — | no 'trabecular artery' (of spleen) in FMA |
| VERAID0038 | GI_IPDA_ANT | Ant. inf. pancreaticoduodenal | exact | FMA:70479 | Anterior inferior pancreaticoduodenal artery |  |
| VERAID0039 | GI_IPDA_POST | Post. inf. pancreaticoduodenal | exact | FMA:70480 | Posterior inferior pancreaticoduodenal artery |  |
| VERAID0045 | GI_APPENDICULAR | Appendicular a. | exact | FMA:14818 | Appendicular artery |  |
| VERAID0046 | GI_MARGINAL_R | Marginal a. (right) | proposed | FMA:14831 | Marginal artery of colon | many-to-one: FMA single 'Marginal artery of colon'; VeraLex splits R/L |
| VERAID0047 | GI_VASA_RECTA_SB | Vasa recta (small bowel) | none | — | — | FMA 'vasa recta' are renal; intestinal straight arteries not a distinct FMA arterial class |
| VERAID0050 | ADR_SUP_R | R. superior suprarenal aa. | exact | FMA:14864 | Right superior suprarenal artery | VeraLex plural 'aa.' -> FMA singular |
| VERAID0051 | ADR_SUP_L | L. superior suprarenal aa. | exact | FMA:14865 | Left superior suprarenal artery | plural->singular |
| VERAID0054 | ADR_INF_R | R. inferior suprarenal a. | exact | FMA:69265 | Right inferior suprarenal artery |  |
| VERAID0055 | ADR_INF_L | L. inferior suprarenal a. | exact | FMA:69266 | Left inferior suprarenal artery |  |
| VERAID0058 | REN_ANT_DIV | R. anterior division | exact | FMA:70486 | Anterior division of right renal artery |  |
| VERAID0059 | REN_POST_DIV | R. posterior division | exact | FMA:70489 | Posterior division of right renal artery |  |
| VERAID0060 | REN_APICAL | R. apical segmental a. | synonym | FMA:86340 | Superior segmental branch of right renal artery | FMA syn 'Apical segmental branch' |
| VERAID0061 | REN_UPPER | R. upper (ant. superior) segmental a. | exact | FMA:86342 | Anterior superior segmental branch of right renal artery |  |
| VERAID0062 | REN_MIDDLE | R. middle (ant. inferior) segmental a. | exact | FMA:86344 | Anterior inferior segmental branch of right renal artery |  |
| VERAID0063 | REN_LOWER | R. lower segmental a. | exact | FMA:86346 | Inferior segmental branch of right renal artery |  |
| VERAID0067 | REN_L_ANT_DIV | L. anterior division | exact | FMA:70487 | Anterior division of left renal artery |  |
| VERAID0068 | REN_L_POST_DIV | L. posterior division | exact | FMA:70490 | Posterior division of left renal artery |  |
| VERAID0069 | REN_L_APICAL | L. apical segmental a. | synonym | FMA:86341 | Superior segmental branch of left renal artery | FMA syn 'Apical segmental branch' |
| VERAID0070 | REN_L_UPPER | L. upper (ant. superior) segmental a. | exact | FMA:86343 | Anterior superior segmental branch of left renal artery |  |
| VERAID0071 | REN_L_MIDDLE | L. middle (ant. inferior) segmental a. | exact | FMA:86345 | Anterior inferior segmental branch of left renal artery |  |
| VERAID0072 | REN_L_LOWER | L. lower segmental a. | exact | FMA:86347 | Inferior segmental branch of left renal artery |  |
| VERAID0076 | PEL_OVARIAN_R | R. ovarian a. | exact | FMA:14762 | Right ovarian artery |  |
| VERAID0077 | PEL_OVARIAN_L | L. ovarian a. | exact | FMA:14763 | Left ovarian artery |  |
| VERAID0078 | PEL_TESTICULAR_R | R. testicular a. | exact | FMA:14759 | Right testicular artery |  |
| VERAID0079 | PEL_TESTICULAR_L | L. testicular a. | exact | FMA:14760 | Left testicular artery |  |
| VERAID0086 | GI_MARGINAL_L | Marginal a. (left) | proposed | FMA:14831 | Marginal artery of colon | many-to-one |
| VERAID0087 | GI_ARC_RIOLAN | Arc of Riolan | none | — | — | variable collateral; not canonical -> not in FMA |
| VERAID0091 | PEL_ANT_DIV | R. anterior division (IIA) | exact | FMA:69799 | Anterior division of right internal iliac artery |  |
| VERAID0092 | PEL_POST_DIV | R. posterior division (IIA) | exact | FMA:69801 | Posterior division of right internal iliac artery |  |
| VERAID0098 | PEL_UMBILICAL | R. umbilical a. (patent part) | proposed | FMA:77151 | Patent part of umbilical artery | 'Patent part of umbilical artery' is generic (not lateralized) |
| VERAID0104 | PEL_UT_ASC | R. uterine a. ascending branch | none | — | — | no 'ascending branch of uterine artery' in FMA |
| VERAID0105 | PEL_UT_CERVICOVAG | R. cervicovaginal branch | none | — | — | no 'cervicovaginal branch' in FMA (vaginal artery is a separate vessel) |
| VERAID0106 | PEL_ARCUATE_UT | R. arcuate aa. (uterine) | none | — | — | no 'arcuate artery of uterus' in FMA |
| VERAID0107 | PEL_TUBAL | R. tubal branch | proposed | FMA:75576 | Set of tubal branches of ovarian artery | FMA 'Set of tubal branches of OVARIAN artery' (origin differs; is a Set) |
| VERAID0108 | PEL_PROSTATE | R. prostatic aa. | none | — | — | no standalone 'Prostatic artery' (FMA has prostatic branches of inf. vesical) |
| VERAID0109 | PEL_DEFERENTIAL | R. a. of ductus deferens | proposed | FMA:18930 | Artery of ductus deferens | 'Artery of ductus deferens' generic (not lateralized) |
| VERAID0110 | PEL_CREMASTERIC | R. cremasteric a. | exact | FMA:70193 | Right cremasteric artery |  |
| VERAID0111 | PEL_INF_RECTAL | R. inferior rectal a. | exact | FMA:20825 | Right inferior rectal artery |  |
| VERAID0116 | PEL_ANT_DIV_L | L. anterior division (IIA) | exact | FMA:69800 | Anterior division of left internal iliac artery |  |
| VERAID0117 | PEL_POST_DIV_L | L. posterior division (IIA) | exact | FMA:69802 | Posterior division of left internal iliac artery |  |
| VERAID0123 | PEL_UMBILICAL_L | L. umbilical a. (patent part) | proposed | FMA:77151 | Patent part of umbilical artery | generic, not lateralized |
| VERAID0129 | PEL_UT_ASC_L | L. uterine a. ascending branch | none | — | — | no FMA class |
| VERAID0130 | PEL_UT_CERVICOVAG_L | L. cervicovaginal branch | none | — | — | no FMA class |
| VERAID0131 | PEL_ARCUATE_UT_L | L. arcuate aa. (uterine) | none | — | — | no FMA class |
| VERAID0132 | PEL_TUBAL_L | L. tubal branch | proposed | FMA:75576 | Set of tubal branches of ovarian artery | origin/set mismatch |
| VERAID0133 | PEL_PROSTATE_L | L. prostatic aa. | none | — | — | no FMA class |
| VERAID0134 | PEL_DEFERENTIAL_L | L. a. of ductus deferens | proposed | FMA:18930 | Artery of ductus deferens | generic, not lateralized |
| VERAID0135 | PEL_CREMASTERIC_L | L. cremasteric a. | exact | FMA:70194 | Left cremasteric artery |  |
| VERAID0136 | PEL_INF_RECTAL_L | L. inferior rectal a. | exact | FMA:20826 | Left inferior rectal artery |  |
| VERAID0140 | REN_POST_SUP | R. post. superior segmental | proposed | FMA:86348 | Posterior segmental branch of right renal artery | many-to-one: FMA has a single posterior segmental; VeraLex splits sup/inf |
| VERAID0141 | REN_POST_INF | R. post. inferior segmental | proposed | FMA:86348 | Posterior segmental branch of right renal artery | many-to-one: same FMA class as post-superior |
| VERAID0142 | REN_L_POST_SUP | L. post. superior segmental | proposed | FMA:86349 | Posterior segmental branch of left renal artery | many-to-one |
| VERAID0143 | REN_L_POST_INF | L. post. inferior segmental | proposed | FMA:86349 | Posterior segmental branch of left renal artery | many-to-one |
