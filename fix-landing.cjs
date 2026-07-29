const fs = require('fs');
let code = fs.readFileSync('src/views/LandingPage.tsx', 'utf8');

// 1. Update the global container width for the landing page
code = code.replace(/max-w-7xl/g, 'max-w-[1600px] w-full xl:w-[90%]');

// 2. Hero Grid adjustments
const targetGrid = `grid grid-cols-1 lg:grid-cols-12 gap-12 items-center`;
const replaceGrid = `grid grid-cols-1 lg:grid-cols-24 gap-12 lg:gap-20 items-center`;

const targetLeftCol = `lg:col-span-7 text-center lg:text-left space-y-6`;
const replaceLeftCol = `lg:col-span-13 text-center lg:text-left space-y-6`;

const targetRightCol = `lg:col-span-5`;
const replaceRightCol = `lg:col-span-11`;

if (code.includes(targetGrid)) {
  code = code.replace(targetGrid, replaceGrid);
  console.log('Replaced grid');
}
if (code.includes(targetLeftCol)) {
  code = code.replace(targetLeftCol, replaceLeftCol);
  console.log('Replaced left col');
}
if (code.includes(targetRightCol)) {
  // Be careful, lg:col-span-5 might appear elsewhere. 
  // Let's only replace the first occurrence after the grid.
  const gridIndex = code.indexOf(replaceGrid);
  const rightColIndex = code.indexOf(targetRightCol, gridIndex);
  if (rightColIndex !== -1) {
    code = code.substring(0, rightColIndex) + replaceRightCol + code.substring(rightColIndex + targetRightCol.length);
    console.log('Replaced right col');
  }
}

fs.writeFileSync('src/views/LandingPage.tsx', code);
