# Third-party licenses · تراخيص المكتبات والخطوط

**ملخص عربي:** كل المكتبات المتضمنة في هذا الريبو تحت رخصة MIT، وكل الخطوط تحت رخصة SIL OFL 1.1. مفيش أي رخصة تتعارض مع نشر الكود تحت MIT، ومفيش GPL ولا AGPL ولا رخص تمنع الاستخدام التجاري. المطلوب الوحيد هو إن ملف التراخيص ده يفضل مع أي نسخة من الأداة. التفاصيل والملاحظات تحت بالإنجليزي.

Everything in this repository is either the project's own code or one of the components listed here. All bundled licenses are permissive: MIT for code, SIL OFL 1.1 for fonts.

## Summary

| Component | Version | License | Bundled in | Copyright notice |
| --- | --- | --- | --- | --- |
| fontkit | not recorded, matches 3.x | MIT | `pdfvendor.js` | Copyright (c) 2014-present Devon Govett |
| bidi-js | not recorded, 1.x API | MIT | `pdfvendor.js` | Copyright (c) 2021 Jason Johnston |
| restructure | not recorded, 3.x | MIT | inside fontkit | Copyright (c) 2015-present Devon Govett |
| unicode-trie | not recorded | MIT | inside fontkit | Copyright 2018 |
| unicode-properties | not recorded, 2.x | MIT | inside fontkit | Copyright 2018 |
| brotli | not recorded, 2.x | MIT | inside fontkit (WOFF2) | Devon Govett (see note 5) |
| dfa | not recorded, 2.x | MIT | inside fontkit (AAT) | Devon Govett (see note 5) |
| fflate | not recorded, 0.8.x | MIT | inside fontkit (inflate) | Copyright (c) 2026 Arjun Barrett |
| Amiri, Cairo, IBM Plex Sans Arabic, Inter, Lora, Merriweather, Noto Naskh Arabic, Open Sans, Roboto, Tajawal | Fontsource builds | SIL OFL 1.1 | `fonts/`, `fonts-pdf/` | per-family notices below |

The project's own code (the app, the ZIP reader, the PDF writer, the ATS analyzer, the score card, the LinkedIn import) is MIT, see [`LICENSE`](LICENSE).

## Findings you should know about

1. **No incompatible license.** MIT and OFL 1.1 are both compatible with publishing this repo under MIT. There is no GPL, AGPL, non-commercial or no-derivatives code here, so nothing forces you to change your license or open anything else.
2. **Attribution is required, and this file is it.** MIT asks for the copyright notice and permission notice to travel with the code, and OFL asks for the copyright notice and license text to travel with the fonts. Keep `THIRD-PARTY-LICENSES.md`, `LICENSE` and `fonts/LICENSE-fontsource-OFL.txt` in every copy you distribute: the zip, GitHub Pages, Netlify, anywhere.
3. **The bundle has no license headers inside.** `pdfvendor.js` is a minified build with no comment block, so none of the MIT notices are inside it. That is normal for a minified vendor file, but it means this file is the only place the notices exist. If you rebuild the bundle, keep this file and update the versions.
4. **Versions are not recorded.** The bundle carries no version string for fontkit or bidi-js. The components were identified by what the bundle exposes and the strings it contains: `window.CVVENDOR = {fontkit, bidi}`, fflate's inflate error strings, fontkit's WOFF2 error strings, and the `restructure`/`unicode-trie`/`unicode-properties` table code. The dependency set matches fontkit 3.x. Next time you rebuild, pin the exact versions in this table.
5. **brotli and dfa publish no LICENSE file in their npm tarballs.** Their `package.json` declares MIT and both are by Devon Govett. The notices below are reconstructed from the upstream projects rather than copied from the tarball. If you want to be strict, drop the LICENSE file from `github.com/devongovett/brotli.js` and `github.com/devongovett/dfa` into this repository.
6. **The font license file lists one copyright line for ten families.** `fonts/LICENSE-fontsource-OFL.txt` holds the complete OFL 1.1 text but only Cairo's copyright line. Each other font carries its own copyright notice inside the font's name table, which OFL accepts as machine-readable metadata, so this is not a violation, but a human reader should not have to parse a woff2 to find it. The notices are reproduced below.
7. **The font files are unmodified subsets.** They are the Fontsource-published files, not re-subset or renamed here. Lora and Merriweather declare Reserved Font Names, and the OFL forbids using a reserved name on a modified version. Nothing was modified or renamed in this repo, so that condition is met.
8. **One bundled font is not offered in the UI.** Noto Naskh Arabic is declared in `fonts.css` and is known to the PDF engine (`pdf.js`, font map), but it is not in the font picker (`app.js`, `FONTS`). It accounts for about 595 KB of the repo (126 KB of woff2 plus 469 KB of base64). Not a licensing problem. Either add it to the picker or remove the files.
9. **Merriweather's internal name reads "Merriweather Light 18pt" for both weights.** That is the instance name from the upstream variable font build. Cosmetic, not licensing.
10. **Nothing else is third-party.** No frameworks, no CDN, no analytics, no icon packs, no external fonts at runtime. Every font file in `fonts/` and `fonts-pdf/` is one of the ten families listed above.

## How this audit was done

The zip was unpacked and searched for bundled code, build banners and license strings. `pdfvendor.js` exports `window.CVVENDOR = {fontkit, bidi}`; the inflate, WOFF2 and OpenType error strings identify fontkit's dependencies. Each font's name table was read from the base64 TrueType data in `fonts-pdf/` (name IDs 0, 13 and 14) to get its real copyright notice and license URL. License texts and version metadata were then checked against the published packages on the npm registry and unpkg. Where something could not be established from the artifact itself, it is marked as not recorded rather than guessed.

---

## MIT License

Applies to every JavaScript component in the summary table above. The full permission text is identical for all of them; the copyright line for each component is in the table.

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Copyright notices to include with the text above:

- fontkit: `Copyright (c) 2014-present Devon Govett`
- bidi-js: `Copyright (c) 2021 Jason Johnston`
- restructure: `Copyright (c) 2015-present Devon Govett`
- unicode-trie: `Copyright 2018`
- unicode-properties: `Copyright 2018`
- fflate: `Copyright (c) 2026 Arjun Barrett`
- brotli: `Copyright (c) Devon Govett` (reconstructed, see note 5)
- dfa: `Copyright (c) Devon Govett` (reconstructed, see note 5)

## SIL Open Font License 1.1

Applies to every font file in `fonts/` and `fonts-pdf/`. The same text ships in the repository at [`fonts/LICENSE-fontsource-OFL.txt`](fonts/LICENSE-fontsource-OFL.txt).

```
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

## Font notices

Read from each font's own name table (name ID 0 for the copyright, name ID 14 for the license URL). All ten families point at SIL OFL 1.1.

| Family | Files | Copyright notice in the font |
| --- | --- | --- |
| Amiri | 4 (Arabic and Latin, 400 and 700) | Copyright 2010-2022 The Amiri Project Authors (https://github.com/aliftype/amiri). |
| Cairo | 4 | Copyright 2009 The Cairo Project Authors (https://github.com/Gue3bara/Cairo) |
| IBM Plex Sans Arabic | 4 | Copyright 2019 IBM Corp. All rights reserved. |
| Inter | 2 (Latin) | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) |
| Lora | 2 (Latin) | Copyright 2011 The Lora Project Authors (https://github.com/cyrealtype/Lora-Cyrillic), with Reserved Font Name "Lora". |
| Merriweather | 2 (Latin) | Copyright 2024 The Merriweather Project Authors (https://github.com/EbenSorkin/Merriweather4) with Reserved Font Name "Merriweather". |
| Noto Naskh Arabic | 4 | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic) |
| Open Sans | 2 (Latin) | Copyright 2020 The Open Sans Project Authors (https://github.com/googlefonts/opensans) |
| Roboto | 2 (Latin) | Copyright 2011 The Roboto Project Authors (https://github.com/googlefonts/roboto-classic) |
| Tajawal | 4 | (c) 2017 by Boutros International. All rights reserved. |

Reserved Font Names appear in Lora and Merriweather only. Do not rename or modify those two families in a derivative of this project.

## Arabic summary

- كل مكتبات الجافاسكريبت هنا تحت MIT، وكل الخطوط تحت SIL OFL 1.1.
- المطلوب: إن ملف التراخيص ده وملف `LICENSE` وملف `fonts/LICENSE-fontsource-OFL.txt` يفضلوا موجودين مع أي نسخة تنشرها.
- `pdfvendor.js` ملف مضغوط مافيهوش نصوص التراخيص جواه، فالملف ده هو المرجع.
- نسخ المكتبات مش مسجلة جوه الملف المضغوط. لو أعدت بناء المكتبة، سجّل النسخ هنا.
- الخطوط ملفات Fontsource زي ما هي بدون تعديل، وده بيحقق شرط الأسماء المحفوظة في Lora وMerriweather.
- خط Noto Naskh Arabic موجود في الملفات بس مش ظاهر في اختيار الخطوط. مش مشكلة ترخيص، بس ممكن تشيله أو تضيفه للاختيار.
