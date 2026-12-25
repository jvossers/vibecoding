# Kroon op Kroon (`fritillaria/`)

Mobile-first 3D breeding simulator for crown imperials (*Fritillaria* section *Petilium*). One file, `index.html`, no build step. Three.js 0.160 comes from jsDelivr, fonts from Google Fonts.

**Hidden project.** It is in `hidden` in `_landing/projects.json` and has a `noindex` meta. Do not link to it. **Do not add personal names** (of the person it was made for, or of the breeders) to the page, code, docs or commits unless the user asks. Variety names are fine.

## Structure of `index.html`

Sections are marked with banner comments, in this order:

1. **GENETICS**: no DOM. A genome is 2 to 4 haplotypes; a haplotype is a 120-char string (12 chromosomes x 10 bins) naming the founder haplotype each bin descends from. Alleles, ancestry, linkage and inbreeding all derive from that.
2. **3D PLANT**: `plantGeometry(pheno, seed, highDetail)` builds one merged geometry. 1 unit = 10 cm.
3. **TEXT**: `TX.nl` and `TX.en`. Keep both complete; Dutch is the default.
4. **STATE / 3D STAGE / SCREENS / ACTIONS**. Buttons use `data-a="action"`, handled in the `A` map.

Rules:

- `F` (founders) is part of the save and share-link format: **append only**, never reorder. Changing the locus shuffle or allele seeds changes the look of saved plants.
- User-supplied names (rename, share link, import) must go through `esc()`/`nm()`.
- Run `node fritillaria/test.mjs` after touching the genetics.

## What is documented and what is assumed

Source: "Cultonomy of Fritillaria section Petilium", International Rock Gardener 120 (Dec 2019), tables 1 and 2. From it: height, leaf length, bracts, stem and bract colour, flower size, bulb size, smell and early/late flowering of the founders; yellow = one recessive gene; *F. eduardii* x *F. imperialis* never sets seed; 'Rubra Maxima' is tetraploid; 'Helena' = *F. raddeana* x *F. chitralensis*; the four cultivar groups.

Assumed: everything else, including smell dosage, partly dominant earliness, polygene positions, Y-A linkage, exact days to flower, flower number, resistance, vigour, colours, survival odds and the 5-year generation. The in-app info page (`infoH`) lists these; keep it in step with the code. Varieties whose parents are unpublished have origin `X` (grey). Do not invent parentage.
