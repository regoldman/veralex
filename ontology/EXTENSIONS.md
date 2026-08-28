# VeraLex extensions to the RadLex ontology

_Abdomen & pelvis, v00.02. This file is generated automatically from the ontology data
by `scripts/generate-extensions.mjs` — do not edit by hand; re-run the generator._

VeraLex (Vascular Evidence-based Reference Anatomy) extends RadLex with additional
arterial granularity drawn from the peer-reviewed literature. This document lists
**additions only**: concepts and relations present in VeraLex that RadLex does not
provide. It does not attempt a full structural diff of shared concepts.

**Sourcing.** Every concept carries provenance: a RadLex identifier (RIDxxxxx)
and/or a Foundational Model of Anatomy cross-reference (FMA:xxxxx). Variant origins
and anastomoses cite primary literature. Where a structure is in neither standard
ontology and no single study applies, *Uflacker's Atlas of Vascular Anatomy*
(3rd ed., 2020) is used as a general reference. Source labels below link to a DOI
where one exists, otherwise to the publisher/catalog record.

> **Provenance.** RadLex® is a registered trademark of the Radiological Society of
> North America (RSNA). VeraLex is an independent, research-oriented extension and is
> **not affiliated with, endorsed by, or reviewed by RSNA or the RadLex project.**
> RadLex identifiers (RIDxxxxx) are used here for interoperability only.

## Summary

- Total concepts in graph: **135** — 65 carrying RadLex identifiers, **70** VeraLex-added.
- Added relations: **51** total (10 anastomosis, 41 variant).
- Added concepts by granularity basis: Adrenal branch (4), GI sub-branch / arcade (7), Hepatic segmental (Couinaud) (13), Pancreatic branch (3), Pelvic sub-branch (24), Renal segmental (Graves) (16), Splenic branch (3).

## Added concepts (70)

Nodes introduced by VeraLex that have no RadLex identifier. Parent shows the
concept each attaches to, identified by its VERAID. FMA gives the Foundational
Model of Anatomy cross-reference where the concept is canonical.

| VERAID | Concept | Parent | Region | FMA | Sources |
| --- | --- | --- | --- | --- | --- |
| VERAID0012 | RHA anterior sector | Right hepatic a. (VERAID0009) | Hepatic | [FMA:70441](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70441) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0013 | RHA posterior sector | Right hepatic a. (VERAID0009) | Hepatic | [FMA:70444](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70444) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0014 | Segment V a. | RHA anterior sector (VERAID0012) | Hepatic | [FMA:70443](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70443) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0015 | Segment VIII a. | RHA anterior sector (VERAID0012) | Hepatic | [FMA:70442](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70442) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0016 | Segment VI a. | RHA posterior sector (VERAID0013) | Hepatic | [FMA:70446](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70446) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0017 | Segment VII a. | RHA posterior sector (VERAID0013) | Hepatic | [FMA:70445](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70445) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0018 | Middle hepatic a. (= Segment IV a.) | Left hepatic a. (VERAID0010) | Hepatic | [FMA:70448](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70448) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0019 | Segment 4A a. | Middle hepatic a. (= Segment IV a.) (VERAID0018) | Hepatic | [FMA:70449](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70449) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0020 | Segment 4B a. | Middle hepatic a. (= Segment IV a.) (VERAID0018) | Hepatic | [FMA:70450](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70450) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0021 | LHA lateral branch | Left hepatic a. (VERAID0010) | Hepatic | [FMA:70451](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70451) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0022 | Segment II a. | LHA lateral branch (VERAID0021) | Hepatic | [FMA:70452](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70452) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0023 | Segment III a. | LHA lateral branch (VERAID0021) | Hepatic | [FMA:70453](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70453) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0024 | Segment I a. (caudate) | Left hepatic a. (VERAID0010) | Hepatic | [FMA:77145](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma77145) | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001) |
| VERAID0027 | Ant. sup. pancreaticoduodenal | Sup. pancreaticoduodenal a. (VERAID0025) | Pancreas | [FMA:14782](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14782) | — |
| VERAID0028 | Post. sup. pancreaticoduodenal | Sup. pancreaticoduodenal a. (VERAID0025) | Pancreas | [FMA:14784](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14784) | — |
| VERAID0030 | Great pancreatic a. (a. pancreatica magna) | Splenic a. (VERAID0005) | Pancreas | [FMA:14792](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14792) | — |
| VERAID0031 | Caudal pancreatic a. | Splenic a. (VERAID0005) | Pancreas | [FMA:14793](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14793) | — |
| VERAID0032 | Transverse pancreatic a. | Dorsal pancreatic a. (VERAID0029) | Pancreas | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAID0035 | Splenic polar aa. | Splenic a. (VERAID0005) | Splenic | — | [Bilek et al. 2024](https://doi.org/10.1007/s00276-024-03301-4) |
| VERAID0038 | Ant. inf. pancreaticoduodenal | Inf. pancreaticoduodenal a. (VERAID0037) | Pancreas | [FMA:70479](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70479) | — |
| VERAID0039 | Post. inf. pancreaticoduodenal | Inf. pancreaticoduodenal a. (VERAID0037) | Pancreas | [FMA:70480](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70480) | — |
| VERAID0045 | Appendicular a. | Ileocolic a. (VERAID0042) | SMA | [FMA:14818](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14818) | — |
| VERAID0046 | Marginal artery of colon | Middle colic a. (VERAID0040) | SMA | [FMA:14831](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14831) | — |
| VERAID0047 | Vasa recta (small bowel) | Jejunal aa. (VERAID0043) | SMA | — | [Barnacle et al. 2006](https://doi.org/10.2214/AJR.05.1080) |
| VERAID0050 | R. superior suprarenal aa. | Right inferior phrenic a. (VERAID0048) | Adrenal | [FMA:14864](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14864) | — |
| VERAID0051 | L. superior suprarenal aa. | Left inferior phrenic a. (VERAID0049) | Adrenal | [FMA:14865](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14865) | — |
| VERAID0054 | R. inferior suprarenal a. | Right renal a. (VERAID0056) | Adrenal | [FMA:69265](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma69265) | — |
| VERAID0055 | L. inferior suprarenal a. | Left renal a. (VERAID0057) | Adrenal | [FMA:69266](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma69266) | — |
| VERAID0058 | R. anterior division | Right renal a. (VERAID0056) | Renal | [FMA:70486](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70486) | [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937); [White et al. 2021](https://doi.org/10.1148/rg.2021200162) |
| VERAID0059 | R. posterior division | Right renal a. (VERAID0056) | Renal | [FMA:70489](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70489) | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315); [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280) |
| VERAID0060 | R. apical segmental a. | R. anterior division (VERAID0058) | Renal | [FMA:86340](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86340) | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280); [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAID0061 | R. upper (ant. superior) segmental a. | R. anterior division (VERAID0058) | Renal | [FMA:86342](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86342) | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280); [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAID0062 | R. middle (ant. inferior) segmental a. | R. anterior division (VERAID0058) | Renal | [FMA:86344](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86344) | [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAID0063 | R. lower segmental a. | Right renal a. (VERAID0056) | Renal | [FMA:86346](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86346) | [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937); [White et al. 2021](https://doi.org/10.1148/rg.2021200162); [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315) |
| VERAID0064 | L. anterior division | Left renal a. (VERAID0057) | Renal | [FMA:70487](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70487) | [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937); [White et al. 2021](https://doi.org/10.1148/rg.2021200162) |
| VERAID0065 | L. posterior division | Left renal a. (VERAID0057) | Renal | [FMA:70490](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70490) | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315); [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280) |
| VERAID0066 | L. apical segmental a. | L. anterior division (VERAID0064) | Renal | [FMA:86341](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86341) | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280) |
| VERAID0067 | L. upper (ant. superior) segmental a. | L. anterior division (VERAID0064) | Renal | [FMA:86343](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86343) | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280); [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAID0068 | L. middle (ant. inferior) segmental a. | L. anterior division (VERAID0064) | Renal | [FMA:86345](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86345) | [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAID0069 | L. lower segmental a. | L. anterior division (VERAID0064) | Renal | [FMA:86347](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma86347) | [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937); [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315) |
| VERAID0070 | R. ovarian a. | Abdominal aorta (VERAID0001) | Pelvic ♀ | [FMA:14762](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14762) | — |
| VERAID0071 | L. ovarian a. | Abdominal aorta (VERAID0001) | Pelvic ♀ | [FMA:14763](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14763) | — |
| VERAID0072 | R. testicular a. | Abdominal aorta (VERAID0001) | Pelvic ♂ | [FMA:14759](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14759) | — |
| VERAID0073 | L. testicular a. | Abdominal aorta (VERAID0001) | Pelvic ♂ | [FMA:14760](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma14760) | — |
| VERAID0080 | Arc of Riolan | — | IMA | — | [Shi & Tang 2021](https://doi.org/10.1148/radiol.2021203851); [Wang et al. 2021](https://doi.org/10.3389/fphys.2021.641290) |
| VERAID0084 | R. anterior division (IIA) | R. internal iliac a. (VERAID0083) | Pelvic | [FMA:69799](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma69799) | — |
| VERAID0085 | R. posterior division (IIA) | R. internal iliac a. (VERAID0083) | Pelvic | [FMA:69801](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma69801) | — |
| VERAID0091 | R. umbilical a. (patent part) | R. anterior division (IIA) (VERAID0084) | Pelvic | [FMA:77151](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma77151) | [Hampel et al. 2023](https://doi.org/10.1002/ca.24084) |
| VERAID0092 | L. umbilical a. (patent part) | L. anterior division (IIA) (VERAID0109) | Pelvic | [FMA:77151](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma77151) | [Hampel et al. 2023](https://doi.org/10.1002/ca.24084) |
| VERAID0098 | R. uterine a. ascending branch | R. uterine a. (VERAID0090) | Pelvic ♀ | — | [Konarska-Włosińska et al. 2024](https://doi.org/10.1007/s00276-024-03387-w); [Bayraktar et al. 2026](https://doi.org/10.1007/s44411-025-00458-1) |
| VERAID0099 | R. cervicovaginal branch | R. uterine a. (VERAID0090) | Pelvic ♀ | — | [Konarska-Włosińska et al. 2024](https://doi.org/10.1007/s00276-024-03387-w); [Bayraktar et al. 2026](https://doi.org/10.1007/s44411-025-00458-1) |
| VERAID0100 | R. tubal branch | R. uterine a. ascending branch (VERAID0098) | Pelvic ♀ | [FMA:75576](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma75576) | — |
| VERAID0101 | R. prostatic aa. | R. inferior vesical a. (VERAID0094) | Pelvic ♂ | — | [Dias et al. 2021](https://doi.org/10.1148/rg.2021200144) |
| VERAID0102 | R. a. of ductus deferens | R. inferior vesical a. (VERAID0094) | Pelvic ♂ | [FMA:18930](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma18930) | — |
| VERAID0103 | R. cremasteric a. | R. inferior epigastric a. (VERAID0106) | Pelvic ♂ | [FMA:70193](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70193) | — |
| VERAID0104 | R. inferior rectal a. | R. internal pudendal a. (VERAID0088) | Pelvic | [FMA:20825](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma20825) | — |
| VERAID0109 | L. anterior division (IIA) | L. internal iliac a. (VERAID0108) | Pelvic | [FMA:69800](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma69800) | — |
| VERAID0110 | L. posterior division (IIA) | L. internal iliac a. (VERAID0108) | Pelvic | [FMA:69802](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma69802) | — |
| VERAID0121 | L. uterine a. ascending branch | L. uterine a. (VERAID0115) | Pelvic ♀ | — | [Konarska-Włosińska et al. 2024](https://doi.org/10.1007/s00276-024-03387-w); [Bayraktar et al. 2026](https://doi.org/10.1007/s44411-025-00458-1) |
| VERAID0122 | L. cervicovaginal branch | L. uterine a. (VERAID0115) | Pelvic ♀ | — | [Konarska-Włosińska et al. 2024](https://doi.org/10.1007/s00276-024-03387-w); [Bayraktar et al. 2026](https://doi.org/10.1007/s44411-025-00458-1) |
| VERAID0123 | L. tubal branch | L. uterine a. ascending branch (VERAID0121) | Pelvic ♀ | [FMA:75576](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma75576) | — |
| VERAID0124 | L. prostatic aa. | L. inferior vesical a. (VERAID0117) | Pelvic ♂ | — | [Dias et al. 2021](https://doi.org/10.1148/rg.2021200144) |
| VERAID0125 | L. a. of ductus deferens | L. inferior vesical a. (VERAID0117) | Pelvic ♂ | [FMA:18930](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma18930) | — |
| VERAID0126 | L. cremasteric a. | L. inferior epigastric a. (VERAID0129) | Pelvic ♂ | [FMA:70194](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma70194) | — |
| VERAID0127 | L. inferior rectal a. | L. internal pudendal a. (VERAID0113) | Pelvic | [FMA:20826](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma20826) | — |
| VERAID0131 | R. post. superior segmental | R. posterior division (VERAID0059) | Renal | — | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315) |
| VERAID0132 | R. post. inferior segmental | R. posterior division (VERAID0059) | Renal | — | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315); [White et al. 2021](https://doi.org/10.1148/rg.2021200162) |
| VERAID0133 | L. post. superior segmental | L. posterior division (VERAID0065) | Renal | — | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315) |
| VERAID0134 | L. post. inferior segmental | L. posterior division (VERAID0065) | Renal | — | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315); [White et al. 2021](https://doi.org/10.1148/rg.2021200162) |
| VERAID0135 | Arc of Bühler | — | Celiac | — | [Kowalczyk et al. 2023](https://doi.org/10.1038/s41598-023-36316-9); [Saad et al. 2005](https://doi.org/10.1177/153857440503900407); [Song et al. 2002](https://doi.org/10.1148/radiographics.22.4.g02jl13881) |

## Added relations (51)

Variant origins and anastomoses (collateral pathways). RadLex encodes neither
variant arterial origins nor named anastomoses, so all rows below are additions.

| VERAREL | Relation | From | To | Variant / collateral | Prevalence | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| VERAREL0132 | anastomosis | Ant. sup. pancreaticoduodenal | Ant. inf. pancreaticoduodenal | Ant. pancreaticoduodenal arcade | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0139 | anastomosis | L. middle rectal a. | L. inferior rectal a. | L. middle–inferior rectal | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0141 | anastomosis | L. tubal branch | L. ovarian a. | L. utero-ovarian anastomosis | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0135 | anastomosis | Left gastric a. | Right gastric a. | R.-L. gastric | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0133 | anastomosis | Post. sup. pancreaticoduodenal | Post. inf. pancreaticoduodenal | Post. pancreaticoduodenal arcade | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0138 | anastomosis | R. middle rectal a. | R. inferior rectal a. | R. middle–inferior rectal | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0140 | anastomosis | R. tubal branch | R. ovarian a. | R. utero-ovarian anastomosis | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0134 | anastomosis | Right gastroepiploic a. | Left gastroepiploic a. | R.-L. gastroepiploic | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0136 | anastomosis | Superior rectal a. | R. middle rectal a. | R. superior–middle rectal | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0137 | anastomosis | Superior rectal a. | L. middle rectal a. | L. superior–middle rectal | — | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST) |
| VERAREL0144 | variant | Abdominal aorta | Right hepatic a. | — | 0.2–1.3% | [Imam et al. 2022](https://doi.org/10.5603/FM.a2021.0024) |
| VERAREL0150 | variant | Abdominal aorta | Left gastric a. | — | 3.5–3.9% | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST); [Whitley et al. 2020](https://doi.org/10.1002/ca.23576) |
| VERAREL0151 | variant | Abdominal aorta | Common hepatic a. | — | 2.4–3.5% | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST); [Whitley et al. 2020](https://doi.org/10.1002/ca.23576) |
| VERAREL0153 | variant | Abdominal aorta | Splenic a. | — | 2–8% | [Manatakis et al. 2021](https://doi.org/10.1007/s00276-020-02675-5); [Pandey et al. 2004](https://doi.org/10.1002/ca.10220) |
| VERAREL0161 | variant | Abdominal aorta | Right renal a. | — | 18–21% | [Triantafyllou et al. 2025a](https://doi.org/10.1002/ca.24255); [Gulas et al. 2018](https://doi.org/10.5114/aoms.2015.55203) |
| VERAREL0162 | variant | Abdominal aorta | Left renal a. | — | 18–21% | [Triantafyllou et al. 2025a](https://doi.org/10.1002/ca.24255); [Gulas et al. 2018](https://doi.org/10.5114/aoms.2015.55203) |
| VERAREL0152 | variant | Celiac trunk | Superior mesenteric a. | — | 0.3–0.5% | [Uflacker's Atlas (3rd ed.)](https://catalog.nlm.nih.gov/discovery/fulldisplay/alma9917607473406676/01NLM_INST:01NLM_INST); [Whitley et al. 2020](https://doi.org/10.1002/ca.23576) |
| VERAREL0156 | variant | Celiac trunk | Right inferior phrenic a. | — | 29–36% | [Whitley et al. 2021](https://doi.org/10.1016/j.aanat.2021.151679); [Aslaner et al. 2017](https://doi.org/10.3348/kjr.2017.18.2.336) |
| VERAREL0157 | variant | Celiac trunk | Left inferior phrenic a. | — | 39–46% | [Whitley et al. 2021](https://doi.org/10.1016/j.aanat.2021.151679); [Aslaner et al. 2017](https://doi.org/10.3348/kjr.2017.18.2.336) |
| VERAREL0183 | variant | Celiac trunk | Arc of Bühler | — | 0.9–2.9% | [Kowalczyk et al. 2023](https://doi.org/10.1038/s41598-023-36316-9); [Saad et al. 2005](https://doi.org/10.1177/153857440503900407); [Song et al. 2002](https://doi.org/10.1148/radiographics.22.4.g02jl13881) |
| VERAREL0155 | variant | Common hepatic a. | Splenic a. | — | <1% | [Manatakis et al. 2021](https://doi.org/10.1007/s00276-020-02675-5) |
| VERAREL0143 | variant | Gastroduodenal a. | Right hepatic a. | — | 0.4–1.2% | [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001); [Imam et al. 2022](https://doi.org/10.5603/FM.a2021.0024) |
| VERAREL0174 | variant | L. inferior epigastric a. | L. obturator a. | — | 17–25% | [Sanna et al. 2018](https://doi.org/10.1016/j.injury.2017.12.007); [Noussios et al. 2020](https://doi.org/10.14740/jocmr4062) |
| VERAREL0178 | variant | L. inferior gluteal a. | L. uterine a. | — | 3–5% | [Ostrowski et al. 2023](https://doi.org/10.1002/ca.23983) |
| VERAREL0164 | variant | L. posterior division | L. apical segmental a. | — | ~17% | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280) |
| VERAREL0166 | variant | L. posterior division | L. upper (ant. superior) segmental a. | — | ~10% | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280) |
| VERAREL0176 | variant | L. umbilical a. (patent part) | L. uterine a. | — | 12–14% | [Ostrowski et al. 2023](https://doi.org/10.1002/ca.23983) |
| VERAREL0180 | variant | Left colic a. | Arc of Riolan | — | ~10% | [Standring 2020](https://shop.elsevier.com/books/grays-anatomy/standring/978-0-7020-7705-0) |
| VERAREL0145 | variant | Left gastric a. | Left hepatic a. | — | 8–18% | [Michels 1966](https://doi.org/10.1016/0002-9610(66)90201-7); [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001); [Gebresilassie et al. 2025](https://doi.org/10.1007/s00261-025-05208-z) |
| VERAREL0147 | variant | Left gastric a. | Common hepatic a. | — | <1% | [Michels 1966](https://doi.org/10.1016/0002-9610(66)90201-7) |
| VERAREL0159 | variant | Left gastric a. | Right inferior phrenic a. | — | 1–2% | [Whitley et al. 2021](https://doi.org/10.1016/j.aanat.2021.151679) |
| VERAREL0160 | variant | Left renal a. | Left inferior phrenic a. | — | 0.8–1.5% | [Whitley et al. 2021](https://doi.org/10.1016/j.aanat.2021.151679) |
| VERAREL0168 | variant | Left renal a. | L. lower segmental a. | — | ~17% | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315) |
| VERAREL0170 | variant | Left renal a. | L. testicular a. | — | 3.7–5% | [Terayama et al. 2020](https://doi.org/10.5603/FM.a2020.0063); [Çiçekcibaşi et al. 2002](https://doi.org/10.1016/S0940-9602(02)80126-1) |
| VERAREL0172 | variant | Left renal a. | L. ovarian a. | — | 5–6.3% | [Terayama et al. 2020](https://doi.org/10.5603/FM.a2020.0063); [Çiçekcibaşi et al. 2002](https://doi.org/10.1016/S0940-9602(02)80126-1) |
| VERAREL0179 | variant | Middle colic a. | Arc of Riolan | — | ~10% | [Standring 2020](https://shop.elsevier.com/books/grays-anatomy/standring/978-0-7020-7705-0) |
| VERAREL0149 | variant | Proper hepatic a. | Middle hepatic a. (= Segment IV a.) | — | 1–9% | [Triantafyllou et al. 2025b](https://doi.org/10.1007/s00276-025-03758-x) |
| VERAREL0167 | variant | R. anterior division | R. lower segmental a. | — | variable | [Kafarov et al. 2023](https://doi.org/10.1016/j.heliyon.2023.e15315); [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAREL0173 | variant | R. inferior epigastric a. | R. obturator a. | — | 17–25% | [Sanna et al. 2018](https://doi.org/10.1016/j.injury.2017.12.007); [Noussios et al. 2020](https://doi.org/10.14740/jocmr4062) |
| VERAREL0177 | variant | R. inferior gluteal a. | R. uterine a. | — | 3–5% | [Ostrowski et al. 2023](https://doi.org/10.1002/ca.23983) |
| VERAREL0163 | variant | R. posterior division | R. apical segmental a. | — | 23–25% | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280); [Urban et al. 2001](https://doi.org/10.1148/radiographics.21.2.g01mr1937) |
| VERAREL0165 | variant | R. posterior division | R. upper (ant. superior) segmental a. | — | ~10% | [Mishra et al. 2015](https://doi.org/10.7860/JCDR/2015/12326.6280) |
| VERAREL0175 | variant | R. umbilical a. (patent part) | R. uterine a. | — | 12–14% | [Ostrowski et al. 2023](https://doi.org/10.1002/ca.23983) |
| VERAREL0148 | variant | Right hepatic a. | Middle hepatic a. (= Segment IV a.) | — | 34–44% | [Triantafyllou et al. 2025b](https://doi.org/10.1007/s00276-025-03758-x) |
| VERAREL0158 | variant | Right renal a. | Right inferior phrenic a. | — | 7–10% | [Whitley et al. 2021](https://doi.org/10.1016/j.aanat.2021.151679) |
| VERAREL0169 | variant | Right renal a. | R. testicular a. | — | 3.7–5% | [Terayama et al. 2020](https://doi.org/10.5603/FM.a2020.0063); [Çiçekcibaşi et al. 2002](https://doi.org/10.1016/S0940-9602(02)80126-1) |
| VERAREL0171 | variant | Right renal a. | R. ovarian a. | — | 5–6.3% | [Terayama et al. 2020](https://doi.org/10.5603/FM.a2020.0063); [Çiçekcibaşi et al. 2002](https://doi.org/10.1016/S0940-9602(02)80126-1) |
| VERAREL0142 | variant | Superior mesenteric a. | Right hepatic a. | — | 10–21% | [Michels 1966](https://doi.org/10.1016/0002-9610(66)90201-7); [Favelier et al. 2015](https://doi.org/10.1016/j.diii.2013.12.001); [Samuolyte et al. 2025](https://doi.org/10.3389/fsurg.2025.1593800) |
| VERAREL0146 | variant | Superior mesenteric a. | Common hepatic a. | — | 1.2–2.5% | [Michels 1966](https://doi.org/10.1016/0002-9610(66)90201-7); [Song et al. 2010](https://doi.org/10.1148/radiol.09090389) |
| VERAREL0154 | variant | Superior mesenteric a. | Splenic a. | — | <1% | [Manatakis et al. 2021](https://doi.org/10.1007/s00276-020-02675-5) |
| VERAREL0184 | variant | Superior mesenteric a. | Arc of Bühler | — | 0.9–2.9% | [Kowalczyk et al. 2023](https://doi.org/10.1038/s41598-023-36316-9); [Saad et al. 2005](https://doi.org/10.1177/153857440503900407); [Song et al. 2002](https://doi.org/10.1148/radiographics.22.4.g02jl13881) |

---

_VeraLex Arterial Ontology v00.02 — generated for release 2026-07-22 from `ontology/nodes.json` and `ontology/edges.json`._
