// @ts-check
const { test, expect } = require('@playwright/test');

const FILE_URL = 'file:///E:/OldSATA/Desktop/毕业旅行协调小助手.html';

test.describe('毕业旅行协调小助手 - 全量 E2E 测试', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(FILE_URL);
    await page.waitForLoadState('domcontentloaded');
  });

  // ========== 基础加载 ==========

  test('01 页面加载：标题和核心元素存在', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('毕业旅行协调小助手');
    await expect(page.locator('#days')).toBeVisible();
    await expect(page.locator('#budget')).toBeVisible();
    await expect(page.locator('#btnGenerate')).toBeVisible();
    await expect(page.locator('#btnReset')).toBeVisible();
  });

  test('02 流程图：5个步骤全部显示', async ({ page }) => {
    const steps = page.locator('.flow-step');
    await expect(steps).toHaveCount(5);
    await expect(steps.nth(0)).toHaveText('录入约束');
    await expect(steps.nth(4)).toHaveText('线下选定');
  });

  test('03 答题卡参考区：6个问答项存在', async ({ page }) => {
    const items = page.locator('.answer-item');
    await expect(items).toHaveCount(5); // 02-06 共5项
  });

  // ========== 默认状态 ==========

  test('04 默认值：天数=3，预算=1500', async ({ page }) => {
    await expect(page.locator('#days')).toHaveValue('3');
    await expect(page.locator('#budget')).toHaveValue('1500');
  });

  test('05 默认偏好标签：临海古城、纯海边、内陆古城已选中', async ({ page }) => {
    const activeTags = page.locator('.pref-tag.active');
    await expect(activeTags).toHaveCount(3);
    await expect(activeTags.nth(0)).toHaveText('临海古城');
    await expect(activeTags.nth(1)).toHaveText('纯海边');
    await expect(activeTags.nth(2)).toHaveText('内陆古城');
  });

  test('06 默认约束展示栏：显示正确的天数、预算、偏好', async ({ page }) => {
    await expect(page.locator('#cDays')).toHaveText('3');
    await expect(page.locator('#cBudget')).toHaveText('1500');
    await expect(page.locator('#cPref')).toHaveText('临海古城 > 纯海边 > 内陆古城');
  });

  // ========== 生成方案 - 默认参数 ==========

  test('07 默认参数生成方案：输出3套，首选潮州+汕头', async ({ page }) => {
    // 页面加载时自动生成
    await expect(page.locator('.plan-card')).toHaveCount(3);
    await expect(page.locator('.result-count')).toHaveText('共 3 套');

    // 第一套应为潮州+汕头（临海古城中最便宜）
    const firstCard = page.locator('.plan-card').first();
    await expect(firstCard.locator('.plan-name')).toHaveText('潮州+汕头');
    await expect(firstCard.locator('.plan-type')).toHaveText('临海古城');
    await expect(firstCard.locator('.total')).toHaveText('¥1150');
  });

  test('08 默认参数方案顺序：潮州+汕头 → 泉州 → 台州临海', async ({ page }) => {
    const names = page.locator('.plan-name');
    await expect(names.nth(0)).toHaveText('潮州+汕头');
    await expect(names.nth(1)).toHaveText('泉州');
    await expect(names.nth(2)).toHaveText('台州临海');
  });

  test('09 推荐标记：第一套方案有★推荐标签', async ({ page }) => {
    const firstCard = page.locator('.plan-card').first();
    await expect(firstCard).toHaveClass(/recommended/);
    const secondCard = page.locator('.plan-card').nth(1);
    const secondClass = await secondCard.getAttribute('class');
    expect(secondClass).not.toContain('recommended');
  });

  test('10 费用明细：每张卡片显示交通、住宿、餐饮三项', async ({ page }) => {
    const firstCard = page.locator('.plan-card').first();
    const costItems = firstCard.locator('.cost-item');
    await expect(costItems).toHaveCount(3);
    await expect(costItems.nth(0).locator('.label')).toHaveText('交通路费');
    await expect(costItems.nth(1).locator('.label')).toHaveText('住宿3晚');
    await expect(costItems.nth(2).locator('.label')).toHaveText('餐饮3天');
  });

  test('11 偏好匹配标注：4人偏好匹配显示', async ({ page }) => {
    const firstCard = page.locator('.plan-card').first();
    const matchItems = firstCard.locator('.match-item');
    await expect(matchItems).toHaveCount(4);
    // 潮州+汕头是临海古城，C(海边)和我(古城)都应匹配
    const matchTexts = await matchItems.allTextContents();
    expect(matchTexts[0]).toContain('A');
    expect(matchTexts[1]).toContain('B');
    expect(matchTexts[2]).toContain('C');
    expect(matchTexts[3]).toContain('我');
  });

  test('12 预算使用百分比：潮州+汕头应为77%', async ({ page }) => {
    const firstCard = page.locator('.plan-card').first();
    await expect(firstCard.locator('.budget-percent')).toContainText('77%');
  });

  // ========== 偏好标签切换 ==========

  test('13 取消偏好标签：点击已选中标签取消选中', async ({ page }) => {
    // 取消"内陆古城"
    await page.locator('.pref-tag[data-val="内陆古城"]').click();
    await expect(page.locator('.pref-tag[data-val="内陆古城"]')).not.toHaveClass(/active/);
    // 其他两个仍选中
    await expect(page.locator('.pref-tag[data-val="临海古城"]')).toHaveClass(/active/);
    await expect(page.locator('.pref-tag[data-val="纯海边"]')).toHaveClass(/active/);
  });

  test('14 添加偏好标签：点击未选中标签添加选中', async ({ page }) => {
    // 添加"山水自然"
    await page.locator('.pref-tag[data-val="山水自然"]').click();
    await expect(page.locator('.pref-tag[data-val="山水自然"]')).toHaveClass(/active/);
  });

  test('15 偏好切换后生成：只选纯海边，应输出海边城市', async ({ page }) => {
    // 取消所有，只选纯海边
    await page.locator('.pref-tag[data-val="临海古城"]').click();
    await page.locator('.pref-tag[data-val="内陆古城"]').click();
    await page.locator('#btnGenerate').click();

    const cards = page.locator('.plan-card');
    await expect(cards).toHaveCount(3);
    // 纯海边城市：舟山1170、北海1320、青岛1380
    await expect(page.locator('.plan-name').nth(0)).toHaveText('舟山');
    await expect(page.locator('.plan-name').nth(1)).toHaveText('北海+涠洲岛');
    await expect(page.locator('.plan-name').nth(2)).toHaveText('青岛');
  });

  // ========== 预算调整 ==========

  test('16 降低预算：1000元应只输出低价方案', async ({ page }) => {
    await page.locator('#budget').fill('1000');
    await page.locator('#btnGenerate').click();

    // 1000元以下的城市：凤凰1010、平遥1040、桂林1030、黄山1050...都不行
    // 实际上所有城市费用都>1000，应无结果
    const emptyState = page.locator('.empty-state');
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText('没有符合条件的目的地');
  });

  test('17 中等预算：1200元应输出部分方案', async ({ page }) => {
    await page.locator('#budget').fill('1200');
    await page.locator('#btnGenerate').click();

    const cards = page.locator('.plan-card');
    // ≤1200的临海古城：潮州1150、泉州1200
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(2);
    await expect(page.locator('.plan-name').nth(0)).toHaveText('潮州+汕头');
  });

  test('18 提高预算：2000元应输出更多方案', async ({ page }) => {
    await page.locator('#budget').fill('2000');
    await page.locator('#btnGenerate').click();

    const count = await page.locator('.plan-card').count();
    expect(count).toBe(3); // 仍然最多输出3套
  });

  // ========== 天数调整 ==========

  test('19 天数=2：应筛选2天行程', async ({ page }) => {
    await page.locator('#days').fill('2');
    await page.locator('#btnGenerate').click();

    // 数据库中所有城市都是3天，天数=2时应无结果
    const emptyState = page.locator('.empty-state');
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText('没有符合条件的目的地');
  });

  test('20 天数=5：所有城市通过天数筛选', async ({ page }) => {
    await page.locator('#days').fill('5');
    await page.locator('#btnGenerate').click();

    const count = await page.locator('.plan-card').count();
    expect(count).toBe(3);
  });

  // ========== 约束展示栏联动 ==========

  test('21 约束展示栏：修改参数后实时更新', async ({ page }) => {
    await page.locator('#budget').fill('2000');
    await page.locator('#days').fill('5');
    // 只选都市休闲
    await page.locator('.pref-tag[data-val="临海古城"]').click();
    await page.locator('.pref-tag[data-val="纯海边"]').click();
    await page.locator('.pref-tag[data-val="内陆古城"]').click();
    await page.locator('.pref-tag[data-val="都市休闲"]').click();
    await page.locator('#btnGenerate').click();

    await expect(page.locator('#cDays')).toHaveText('5');
    await expect(page.locator('#cBudget')).toHaveText('2000');
    await expect(page.locator('#cPref')).toHaveText('都市休闲');
  });

  // ========== 重置按钮 ==========

  test('22 重置按钮：恢复默认天数和预算', async ({ page }) => {
    await page.locator('#days').fill('5');
    await page.locator('#budget').fill('800');
    await page.locator('#btnReset').click();

    await expect(page.locator('#days')).toHaveValue('3');
    await expect(page.locator('#budget')).toHaveValue('1500');
  });

  test('23 重置按钮：恢复默认偏好标签', async ({ page }) => {
    // 取消所有标签
    await page.locator('.pref-tag[data-val="临海古城"]').click();
    await page.locator('.pref-tag[data-val="纯海边"]').click();
    await page.locator('.pref-tag[data-val="内陆古城"]').click();
    await page.locator('#btnReset').click();

    const activeTags = page.locator('.pref-tag.active');
    await expect(activeTags).toHaveCount(3);
  });

  test('24 重置按钮：结果区恢复为空状态', async ({ page }) => {
    await page.locator('#budget').fill('500');
    await page.locator('#btnGenerate').click();
    await page.locator('#btnReset').click();

    const emptyState = page.locator('.empty-state');
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText('设置约束条件后点击');
  });

  test('25 重置后重新生成：输出默认3套方案', async ({ page }) => {
    await page.locator('#budget').fill('500');
    await page.locator('#btnGenerate').click();
    await page.locator('#btnReset').click();
    await page.locator('#btnGenerate').click();

    await expect(page.locator('.plan-card')).toHaveCount(3);
    await expect(page.locator('.plan-name').nth(0)).toHaveText('潮州+汕头');
  });

  // ========== 边界情况 ==========

  test('26 极低预算100元：无结果', async ({ page }) => {
    await page.locator('#budget').fill('100');
    await page.locator('#btnGenerate').click();
    await expect(page.locator('.empty-state')).toContainText('没有符合条件的目的地');
  });

  test('27 极高预算5000元：仍输出3套', async ({ page }) => {
    await page.locator('#budget').fill('5000');
    await page.locator('#btnGenerate').click();
    await expect(page.locator('.plan-card')).toHaveCount(3);
  });

  test('28 取消所有偏好标签：仍能生成方案（降级为默认排序）', async ({ page }) => {
    await page.locator('.pref-tag[data-val="临海古城"]').click();
    await page.locator('.pref-tag[data-val="纯海边"]').click();
    await page.locator('.pref-tag[data-val="内陆古城"]').click();
    await page.locator('#btnGenerate').click();

    // 应有结果（代码中 prefs 为空时降级为默认偏好）
    const count = await page.locator('.plan-card').count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  // ========== 卡片交互 ==========

  test('29 卡片悬停效果：hover 时不崩溃', async ({ page }) => {
    const firstCard = page.locator('.plan-card').first();
    await firstCard.hover();
    // 确保hover后卡片仍可见
    await expect(firstCard).toBeVisible();
  });

  test('30 费用明细数值正确：潮州+汕头 路费350+住宿420+餐饮380=1150', async ({ page }) => {
    const firstCard = page.locator('.plan-card').first();
    const costValues = firstCard.locator('.cost-item .value');
    await expect(costValues.nth(0)).toHaveText('¥350');
    await expect(costValues.nth(1)).toHaveText('¥420');
    await expect(costValues.nth(2)).toHaveText('¥380');
  });

  // ========== 数据完整性 ==========

  test('31 泉州费用明细：路费380+住宿480+餐饮340=1200', async ({ page }) => {
    const secondCard = page.locator('.plan-card').nth(1);
    const costValues = secondCard.locator('.cost-item .value');
    await expect(costValues.nth(0)).toHaveText('¥380');
    await expect(costValues.nth(1)).toHaveText('¥480');
    await expect(costValues.nth(2)).toHaveText('¥340');
    await expect(secondCard.locator('.total')).toHaveText('¥1200');
  });

  test('32 台州临海费用明细：路费420+住宿540+餐饮360=1320', async ({ page }) => {
    const thirdCard = page.locator('.plan-card').nth(2);
    const costValues = thirdCard.locator('.cost-item .value');
    await expect(costValues.nth(0)).toHaveText('¥420');
    await expect(costValues.nth(1)).toHaveText('¥540');
    await expect(costValues.nth(2)).toHaveText('¥360');
    await expect(thirdCard.locator('.total')).toHaveText('¥1320');
  });
});
