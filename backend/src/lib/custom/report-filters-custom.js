const angularExpressions = require('angular-expressions');

const expressions = {};

const normalizeText = (s) => String(s || '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\s]+/g, ' ')
    .trim()
    .toLowerCase();

const matchOption = (input, target) => {
    if (!target || !input) return '☐';
    const targetNorm = normalizeText(target);
    const list = Array.isArray(input) ? input : [input];
    return list.some((item) => normalizeText(item) === targetNorm) ? '☒' : '☐';
};

expressions.fixCheck = function(input, optionIndex) {
    const map = {
        1: 'تغییر در سطح کد برنامه کاربردی',
        2: 'اعمال تنظیمات در سطح WAF یا Firewall',
        3: 'تغییر در تنظیمات وب‌سرور یا کامپوننت‌های قابل تنظیم دیگر'
    };
    return matchOption(input, map[optionIndex]);
};

expressions.condCheck = function(input, optionIndex) {
    const map = {
        1: 'جعبه سیاه',
        2: 'جعبه سفید',
        3: 'جعبه خاکستری',
        4: 'اینترنت',
        5: 'شبکه داخلی',
        6: 'محیط شبیه‌سازی شده',
        7: 'محیط عملیاتی',
        8: 'مشاهده نشده',
        9: 'WAF',
        10: 'Firewall',
        11: 'Load Balancer'
    };
    return matchOption(input, map[optionIndex] || optionIndex);
};

expressions.splitTable = function(input) {
    if (!input) return [];

    const stripHtml = (html) => String(html || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'");

    const extractText = (node) => {
        if (typeof node === 'string') return stripHtml(node);
        if (Array.isArray(node)) return node.map(extractText).join('\n');
        if (node && typeof node === 'object') {
            if (node.text !== undefined) return extractText(node.text);
            if (node.paragraphs !== undefined) return extractText(node.paragraphs);
        }
        return '';
    };

    const rawLines = [];
    if (Array.isArray(input)) {
        for (const item of input) {
            const t = extractText(item);
            if (t) rawLines.push(...t.split(/\r?\n/));
        }
    } else if (typeof input === 'string') {
        rawLines.push(...stripHtml(input).split(/\r?\n/));
    }

    const rows = [];
    for (const raw of rawLines) {
        const line = raw.trim();
        if (!line) continue;
        const sepIdx = line.indexOf('|');
        if (sepIdx !== -1) {
            rows.push({
                title: line.slice(0, sepIdx).trim(),
                desc: line.slice(sepIdx + 1).trim()
            });
        } else {
            rows.push({ title: line, desc: '' });
        }
    }
    return rows;
};

angularExpressions.filters.fixCheck = expressions.fixCheck;
angularExpressions.filters.condCheck = expressions.condCheck;
angularExpressions.filters.splitTable = expressions.splitTable;

module.exports = {
    expressions,
    subTemplatingFilters: {}
};
