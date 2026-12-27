# Eye check

A picture eye check for children around 3, on a TV 10 feet away, or an iPhone or iPad 5 feet away. The child names one
black and white picture at a time, with each eye covered in turn, and the pictures get smaller.

**Use it:** https://ericpryzant.github.io/apps/eye-check/

It's a rough check at home. The pictures aren't clinically calibrated, and it can't replace an eye exam.

## How it works

- **Size:** you enter the TV's size and check a bar with a tape measure, or with a credit card on a phone or iPad. Pictures are 6.6 arcminutes
  tall at 20/20, the size used for the [LEA symbols](http://www.lea-test.fi/en/vistests/pediatric/history/symbhist.html).
- **Sharpness:** a size is left out if a pixel covers more than half of its finest detail.
- **Scoring:** four pictures at 20/60, 20/50, 20/40 and 20/30. Three right passes that size. 20/50 is
  what's [expected at age 3](https://nationalcenter.preventblindness.org/wp-content/uploads/sites/22/2021/04/vision_screening_table2021.pdf).
- **Practice:** pictures the child can't name when they're big are left out.
- Nothing is saved or sent anywhere.

All the drawings are original, in `pictures.js`.

## Videos

`video/make.py` makes a 4K video of the same test for one TV size. The usage is at the top of the file.
