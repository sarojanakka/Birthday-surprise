const { test, expect } = require('@playwright/test');

test('full cinematic flow reaches final surprise and confirms YES action', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));

  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', {
      configurable: true,
      get() {
        return this._srcObject || null;
      },
      set(value) {
        this._srcObject = value;
        setTimeout(() => this.dispatchEvent(new Event('loadeddata')), 0);
      }
    });
    HTMLMediaElement.prototype.play = async function play() {
      this.dispatchEvent(new Event('playing'));
    };

    navigator.mediaDevices = {
      getUserMedia: async () => ({
        getTracks: () => [{ stop() {} }]
      })
    };

    const descriptor = new Float32Array([0.1, 0.2, 0.3]);
    window.faceapi = {
      nets: {
        ssdMobilenetv1: { loadFromUri: async () => {} },
        faceLandmark68Net: { loadFromUri: async () => {} },
        faceRecognitionNet: { loadFromUri: async () => {} }
      },
      detectSingleFace: () => ({
        withFaceLandmarks: () => ({
          withFaceDescriptor: async () => ({ descriptor })
        })
      }),
      LabeledFaceDescriptors: class LabeledFaceDescriptors {
        constructor(label, descriptors) {
          this.label = label;
          this.descriptors = descriptors;
        }
      },
      FaceMatcher: class FaceMatcher {
        constructor(labeledDescriptors, threshold) {
          this.labeledDescriptors = labeledDescriptors;
          this.threshold = threshold;
        }
        findBestMatch() {
          return { label: 'Reference', distance: 0.22 };
        }
      }
    };
  });

  await page.route('https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js', route => {
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
  });

  await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(250);

  await page.click('#s1 [data-next="2"]');
  await page.click('#verifyBtn');
  await expect(page.locator('#stepIndicator')).toContainText('Step 3 / 11');

  await page.click('#s3 [data-next="4"]');
  await page.click('#storyNext');
  await page.click('#storyPrev');
  await page.click('#s4 [data-next="5"]');

  await page.click('#memoryNext');
  await page.click('#memoryPrev');
  await page.click('#s5 [data-next="6"]');

  await page.click('#evidenceNext');
  await page.click('#s6 [data-next="7"]');

  await page.click('#reasonButton');
  await page.click('#reasonButton');
  await page.click('#reasonButton');
  await page.click('#s7 [data-next="8"]');

  await page.getByRole('button', { name: 'Me ❤️' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'Why is this even a question?' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'Me' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'One Eternity' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'You, but you will admit it like hell 😏' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'Neither, we just end up laughing' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'There is no wrong answer because it\'s You ❤️' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'Do all of the above' }).click();
  await page.waitForTimeout(520);
  await page.getByRole('button', { name: 'Nice try, but still No' }).click();
  await page.waitForTimeout(520);
  await page.click('#quizContinue');

  for (let i = 0; i < 9; i += 1) {
    if (await page.locator('#gameContinue').isVisible()) break;
    await page.locator('#gameGrid button').nth(i).click();
    await page.waitForTimeout(120);
  }
  await expect(page.locator('#gameContinue')).toBeVisible();
  await page.click('#gameContinue');

  await page.click('#s10 [data-next="11"]');
  await page.waitForTimeout(1000);
  await page.hover('#noBtn');
  await page.click('#yesBtn');

  await expect(page.locator('#yesMessage')).toBeVisible();
  await expect(page.locator('#stepIndicator')).toContainText('Step 11 / 11');
  expect(pageErrors).toEqual([]);
});
