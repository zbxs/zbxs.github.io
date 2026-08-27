interface PostIndexItem {
    title: string;
    date: string;
    timestamp: number;
    year: string;
    permalink: string;
    description: string;
    content: string;
    categories: string[];
    tags: string[];
}

window.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector<HTMLFormElement>('#post-filter-form');
    const keyword = document.querySelector<HTMLInputElement>('#post-filter-keyword');
    const year = document.querySelector<HTMLSelectElement>('#post-filter-year');
    const category = document.querySelector<HTMLSelectElement>('#post-filter-category');
    const tag = document.querySelector<HTMLSelectElement>('#post-filter-tag');
    const resultSection = document.querySelector<HTMLElement>('#post-filter-results');
    const resultTitle = document.querySelector<HTMLElement>('.post-filter-results__title');
    const resultList = document.querySelector<HTMLElement>('.post-filter-results__list');
    const defaultFeed = document.querySelector<HTMLElement>('#default-post-feed');

    if (!form || !keyword || !year || !category || !tag || !resultSection || !resultTitle || !resultList || !defaultFeed) return;

    let dataPromise: Promise<PostIndexItem[]> | null = null;
    let inputTimer: number | undefined;

    const getData = () => {
        if (!dataPromise) {
            dataPromise = fetch(form.dataset.indexUrl || '/index.json')
                .then((response) => {
                    if (!response.ok) throw new Error('文章索引加载失败');
                    return response.json() as Promise<PostIndexItem[]>;
                });
        }
        return dataPromise;
    };

    const normalize = (value: string) => value.trim().toLocaleLowerCase('zh-CN');

    const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const appendHighlightedText = (element: HTMLElement, text: string, keywords: string[]) => {
        if (!keywords.length) {
            element.textContent = text;
            return;
        }

        const pattern = new RegExp(keywords.map(escapeRegExp).sort((a, b) => b.length - a.length).join('|'), 'gi');
        let cursor = 0;
        for (const match of text.matchAll(pattern)) {
            const index = match.index ?? 0;
            if (index > cursor) element.append(document.createTextNode(text.slice(cursor, index)));
            const mark = document.createElement('mark');
            mark.textContent = match[0];
            element.append(mark);
            cursor = index + match[0].length;
        }
        if (cursor < text.length) element.append(document.createTextNode(text.slice(cursor)));
    };

    const getPreview = (item: PostIndexItem, keywords: string[]) => {
        const source = [item.description, item.content].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (!source) return '';
        if (!keywords.length) return source.slice(0, 150);

        const normalizedSource = source.toLocaleLowerCase('zh-CN');
        const firstMatch = keywords.reduce((nearest, word) => {
            const position = normalizedSource.indexOf(word);
            return position >= 0 && (nearest < 0 || position < nearest) ? position : nearest;
        }, -1);

        if (firstMatch < 0) return source.slice(0, 150);
        const start = Math.max(0, firstMatch - 45);
        const end = Math.min(source.length, firstMatch + 115);
        return `${start > 0 ? '…' : ''}${source.slice(start, end)}${end < source.length ? '…' : ''}`;
    };

    const hasActiveFilter = () => Boolean(
        normalize(keyword.value) || year.value || category.value || tag.value
    );

    const setQueryString = () => {
        const url = new URL(window.location.href);
        const fields: Array<[string, string]> = [
            ['keyword', keyword.value.trim()],
            ['year', year.value],
            ['category', category.value],
            ['tag', tag.value]
        ];

        for (const [name, value] of fields) {
            if (value) url.searchParams.set(name, value);
            else url.searchParams.delete(name);
        }
        window.history.replaceState({}, '', url);
    };

    const createResult = (item: PostIndexItem, keywords: string[]) => {
        const article = document.createElement('article');
        const link = document.createElement('a');
        link.href = item.permalink;

        const details = document.createElement('div');
        details.className = 'article-details';

        const titleElement = document.createElement('h2');
        titleElement.className = 'article-title';
        appendHighlightedText(titleElement, item.title, keywords);

        const preview = document.createElement('section');
        preview.className = 'article-preview';
        appendHighlightedText(preview, getPreview(item, keywords), keywords);

        const meta = document.createElement('footer');
        meta.className = 'article-meta post-filter-result__meta';
        const time = document.createElement('time');
        time.dateTime = item.date;
        time.textContent = item.date;
        meta.append(time);

        details.append(titleElement, preview, meta);
        link.append(details);

        if (item.tags.length) {
            const tags = document.createElement('div');
            tags.className = 'archive-entry-tags';
            tags.setAttribute('aria-label', '文章标签');
            item.tags.forEach((itemTag) => {
                const badge = document.createElement('span');
                badge.textContent = itemTag;
                tags.append(badge);
            });
            link.append(tags);
        }

        article.append(link);
        return article;
    };

    const showDefaultFeed = () => {
        resultSection.classList.add('hidden');
        resultList.replaceChildren();
        defaultFeed.classList.remove('hidden');
    };

    const applyFilters = async () => {
        setQueryString();
        if (!hasActiveFilter()) {
            showDefaultFeed();
            return;
        }

        const keywords = normalize(keyword.value).split(/\s+/).filter(Boolean);
        const selectedCategory = normalize(category.value);
        const selectedTag = normalize(tag.value);
        const selectedYear = year.value;
        const data = await getData();

        const results = data.filter((item) => {
            const searchable = normalize([
                item.title,
                item.description,
                item.content,
                ...item.categories,
                ...item.tags
            ].join(' '));

            return keywords.every((word) => searchable.includes(word))
                && (!selectedYear || item.year === selectedYear)
                && (!selectedCategory || item.categories.some((value) => normalize(value) === selectedCategory))
                && (!selectedTag || item.tags.some((value) => normalize(value) === selectedTag));
        }).sort((a, b) => b.timestamp - a.timestamp);

        resultList.replaceChildren(...results.map((item) => createResult(item, keywords)));
        resultTitle.textContent = `找到 ${results.length} 篇文章 · 按时间从新到旧`;
        defaultFeed.classList.add('hidden');
        resultSection.classList.remove('hidden');

        if (!results.length) {
            const empty = document.createElement('p');
            empty.className = 'post-filter-results__empty';
            empty.textContent = '没有符合全部条件的文章，请减少筛选条件后重试。';
            resultList.append(empty);
        }
    };

    const restoreFromQueryString = () => {
        const params = new URLSearchParams(window.location.search);
        keyword.value = params.get('keyword') || '';
        year.value = params.get('year') || '';
        category.value = params.get('category') || '';
        tag.value = params.get('tag') || '';
    };

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        void applyFilters();
    });

    keyword.addEventListener('input', () => {
        window.clearTimeout(inputTimer);
        inputTimer = window.setTimeout(() => void applyFilters(), 120);
    });
    keyword.addEventListener('compositionend', () => void applyFilters());
    year.addEventListener('change', () => void applyFilters());
    category.addEventListener('change', () => void applyFilters());
    tag.addEventListener('change', () => void applyFilters());
    form.addEventListener('reset', () => {
        window.setTimeout(() => {
            setQueryString();
            showDefaultFeed();
        }, 0);
    });

    restoreFromQueryString();
    if (hasActiveFilter()) void applyFilters();
});
