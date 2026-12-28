# What others made

**Exercise pictures** by [RepDB](https://repdb.co), free to use in apps with this credit. They are not
part of this repository; `npm run pictures` brings them from
[their own repository](https://github.com/sergei-argutin/exercise-dataset). Read
[their licence](https://github.com/sergei-argutin/exercise-dataset/blob/main/LICENSE-DATA.md) before
using them somewhere else.

**The drawing of the body** in `src/ui/body-paths.ts` comes from
[react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter):

> MIT License. Copyright (c) 2022 ELABBASSI Hicham
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
> associated documentation files (the "Software"), to deal in the Software without restriction,
> including without limitation the rights to use, copy, modify, merge, publish, distribute,
> sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or
> substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
> NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
> DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
> OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

**Icons**: [Material Symbols](https://github.com/google/material-design-icons), Apache License 2.0.

**Packaged products**: [Open Food Facts](https://world.openfoodfacts.org), Open Database License
(ODbL). The app asks for a product when its barcode is scanned or its name is searched; the pictures of
products are under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The names of the
additives in `src/data/additive-names.ts` come from its list of additives and stay under the ODbL;
`node tools/additives.mjs` brings them again.
