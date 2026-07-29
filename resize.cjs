const fs = require('fs');
let code = fs.readFileSync('src/components/GcashModule.tsx', 'utf8');

const target = `                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => setAdminQrUrl(reader.result as string);
                      reader.readAsDataURL(f);
                    }}`;

const replacement = `                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const img = new Image();
                          img.onload = () => {
                            const canvas = document.createElement('canvas');
                            const MAX_WIDTH = 800;
                            const MAX_HEIGHT = 800;
                            let width = img.width;
                            let height = img.height;
                            if (width > height) {
                              if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
                            } else {
                              if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
                            }
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, width, height);
                              setAdminQrUrl(canvas.toDataURL('image/jpeg', 0.8));
                            } else {
                              setAdminQrUrl(event.target?.result as string);
                            }
                          };
                          img.src = event.target?.result as string;
                        };
                        reader.readAsDataURL(f);
                      } else {
                        const reader = new FileReader();
                        reader.onload = () => setAdminQrUrl(reader.result as string);
                        reader.readAsDataURL(f);
                      }
                    }}`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/GcashModule.tsx', code);
