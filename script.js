// ============================================================
// 页面缓存
// ============================================================
const searchInput = document.getElementById('searchInput');
const clearBtn = document.getElementById('clearBtn');
const searchStats = document.getElementById('searchStats');
const contentArea = document.getElementById('content-area');


// ============================================================
// 搜索功能
// ============================================================
function initSearchCache() {
    document.querySelectorAll('.section').forEach(section => {
        section.dataset.searchText = section.textContent.toLowerCase();
    });
}


function doSearch() {
    const keyword = searchInput.value.trim().toLowerCase();
    const sections = contentArea.querySelectorAll('.section');

    let visibleCount = 0;

    sections.forEach(section => {

        const text = section.dataset.searchText || '';

        const match = !keyword || text.includes(keyword);

        section.style.display = match ? '' : 'none';

        if (match) visibleCount++;
    });


    let noResult = document.querySelector('.no-result-global');

    if (!noResult) {
        noResult = document.createElement('div');
        noResult.className = 'no-result no-result-global';
        noResult.innerHTML =
            '<span class="icon">🔮</span>没有找到匹配的排面<br>试试其他关键词吧';

        contentArea.appendChild(noResult);
    }


    noResult.classList.toggle(
        'show',
        visibleCount === 0 && keyword.length > 0
    );


    searchStats.textContent =
        keyword ? `共 ${visibleCount} 个排面匹配` : '';

    clearBtn.classList.toggle(
        'visible',
        keyword.length > 0
    );
}


searchInput.addEventListener('input', doSearch);


clearBtn.addEventListener('click', function () {
    searchInput.value = '';
    doSearch();
    searchInput.focus();
});


// ============================================================
// 折叠展开（一级 + 二级合并）
// ============================================================
function toggleCollapse(id, parentClass) {

    const content = document.getElementById(id);

    if (!content) return;


    const parent = content.closest(parentClass);

    if (!parent) return;


    const icon = parent.querySelector('.toggle-icon');

    const isOpen = content.classList.contains('open');


    content.classList.toggle('open', !isOpen);

    content.style.display = isOpen ? 'none' : 'block';


    if (icon) {
        icon.classList.toggle('open', !isOpen);
    }
}


// 保留原调用方式，避免HTML需要修改
function toggleSection(id) {
    toggleCollapse(id, '.section');
}


function toggleSubSection(id) {
    toggleCollapse(id, '.sub-section');
}


// ============================================================
// 初始化折叠状态
// ============================================================
function initAllSections() {

    document.querySelectorAll(
        '.section-content,.sub-section-content'
    ).forEach(el => {

        const isOpen = el.classList.contains('open');

        el.style.display = isOpen ? 'block' : 'none';
    });


    document.querySelectorAll('.toggle-icon').forEach(icon => {

        const parent =
            icon.closest('.section,.sub-section');

        if (!parent) return;


        const content =
            parent.querySelector(
                '.section-content,.sub-section-content'
            );


        if (
            content &&
            content.classList.contains('open')
        ) {
            icon.classList.add('open');
        } else {
            icon.classList.remove('open');
        }

    });
}


// ============================================================
// 复制功能
// ============================================================
function showToast(msg) {

    let toast =
        document.querySelector('.toast-msg');


    if (!toast) {

        toast = document.createElement('div');

        toast.className = 'toast-msg';

        document.body.appendChild(toast);
    }


    toast.textContent = msg;

    toast.classList.add('show');


    clearTimeout(toast._timer);


    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
    }, 1800);
}


// ============================================================
// 复制具体内容
// ============================================================
function copyFace(btn) {

    const block = btn.closest('.face-block');

    if (!block) return;


    const pre = block.querySelector('pre, .pre-like');

    if (!pre) return;


    let text = pre.innerText;


    // 保留原始排版，不处理行首空格

    if (
        navigator.clipboard &&
        navigator.clipboard.writeText
    ) {

        navigator.clipboard.writeText(text)
            .then(() => {
                showToast('✅ 排面已复制！');
            })
            .catch(() => {
                fallbackCopy(text);
            });

    } else {

        fallbackCopy(text);

    }
}


// ============================================================
// 备用复制方案
// ============================================================
function fallbackCopy(text) {

    const textarea =
        document.createElement('textarea');


    textarea.value = text;

    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';


    document.body.appendChild(textarea);


    textarea.select();


    try {

        document.execCommand('copy');

        showToast('✅ 排面已复制（微信专用）！');

    } catch (e) {

        showToast('❌ 复制失败，请手动复制');

    }


    document.body.removeChild(textarea);
}


// ============================================================
// 注入复制按钮
// ============================================================
function injectCopyButtons() {

    document.querySelectorAll('.face-block')
        .forEach(block => {


            if (block.querySelector('.copy-btn')) {
                return;
            }


            const label =
                block.querySelector('.face-label');


            if (!label) return;



            const btn =
                document.createElement('span');


            btn.className = 'copy-btn';

            btn.textContent = '📋 复制';



            btn.onclick = function (e) {

                e.stopPropagation();

                copyFace(this);

            };


            label.appendChild(btn);

        });
}


// ============================================================
// 刷新UI
// ============================================================
function refreshUI() {

    initAllSections();

    initSearchCache();

    doSearch();

    injectCopyButtons();

}


// ============================================================
// 监听内容变化
// ============================================================

// 优化：这里只需要监听新增内容后补按钮
const observer = new MutationObserver(() => {

    injectCopyButtons();

    initSearchCache();

});


observer.observe(
    contentArea,
    {
        childList: true,
        subtree: true
    }
);


// ============================================================
// 初始化
// ============================================================
document.addEventListener(
    'DOMContentLoaded',
    function () {

        refreshUI();

    }
);


// ============================================================
// 品牌切换 UNITE ↔ RUNINTO（含特殊字符替换）
// ============================================================
const BRAND_OLD = 'UNITE';
const BRAND_NEW = 'RUNINTO';
const SPECIAL_OLD = '𝐔𝐍𝐈𝐓𝐄';
const SPECIAL_NEW = '𝐑𝐔𝐍𝐈𝐍𝐓𝐎';
let isRuninto = false;

function switchBrand(toRuninto) {
    isRuninto = toRuninto;
    const target = toRuninto ? BRAND_NEW : BRAND_OLD;
    const targetSpecial = toRuninto ? SPECIAL_NEW : SPECIAL_OLD;
    const sourceSpecial = toRuninto ? SPECIAL_OLD : SPECIAL_NEW;

    // 1. 替换页面标题（普通文本）
    document.title = document.title.replaceAll(BRAND_OLD, target).replaceAll(BRAND_NEW, target);

    // 2. 替换所有文本节点（包含普通文本 + 特殊字符）
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: function(node) {
                // 跳过开关内部的文本
                if (node.parentElement && node.parentElement.closest && node.parentElement.closest('.brand-switch')) {
                    return NodeFilter.FILTER_REJECT;
                }
                // 跳过 script 和 style
                if (node.parentElement && (node.parentElement.tagName === 'SCRIPT' || node.parentElement.tagName === 'STYLE')) {
                    return NodeFilter.FILTER_REJECT;
                }
                // 只处理包含目标字符串的文本节点
                if (node.textContent.includes(BRAND_OLD) || 
                    node.textContent.includes(BRAND_NEW) ||
                    node.textContent.includes(SPECIAL_OLD) ||
                    node.textContent.includes(SPECIAL_NEW)) {
                    return NodeFilter.FILTER_ACCEPT;
                }
                return NodeFilter.FILTER_SKIP;
            }
        }
    );

    let node;
    const nodesToReplace = [];
    while (node = walker.nextNode()) {
        nodesToReplace.push(node);
    }

    // 批量替换
    nodesToReplace.forEach(textNode => {
        let newText = textNode.textContent;
        // 替换普通文本
        newText = newText.replaceAll(BRAND_OLD, target);
        newText = newText.replaceAll(BRAND_NEW, target);
        // 替换特殊字符（数学符号字体）
        newText = newText.replaceAll(SPECIAL_OLD, targetSpecial);
        newText = newText.replaceAll(SPECIAL_NEW, targetSpecial);
        textNode.textContent = newText;
    });

    // 3. 更新开关标签样式
    const labels = document.querySelectorAll('.brand-switch .brand-label');
    if (labels.length >= 2) {
        labels.forEach(label => {
            const brand = label.dataset.brand;
            if (brand === target) {
                label.classList.add('active');
                label.classList.remove('inactive');
            } else {
                label.classList.add('inactive');
                label.classList.remove('active');
            }
        });
    }

    // 4. 更新开关状态（避免无限循环）
    const toggle = document.getElementById('brandToggle');
    if (toggle && toggle.checked !== toRuninto) {
        toggle.checked = toRuninto;
    }

    // 5. 触发搜索刷新
    if (typeof doSearch === 'function') {
        if (typeof initSearchCache === 'function') {
            initSearchCache();
        }
        doSearch();
    }
}

// 监听开关事件
document.addEventListener('DOMContentLoaded', function() {
    const toggle = document.getElementById('brandToggle');
    if (toggle) {
        toggle.addEventListener('change', function() {
            switchBrand(this.checked);
        });
    }
});


setTimeout(
    refreshUI,
    100
);