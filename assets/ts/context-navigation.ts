interface NavigationPost {
    title: string;
    date: string;
    timestamp: number;
    year: string;
    permalink: string;
    categories: string[];
    tags: string[];
}

type ReadingScope = 'all' | 'year' | 'category' | 'tag';

window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll<HTMLElement>('[data-context-navigation]').forEach((navigation) => {
        const currentUrl = navigation.dataset.currentUrl;
        const indexUrl = navigation.dataset.indexUrl;
        const contextLabel = navigation.querySelector<HTMLElement>('[data-context-label]');
        const newerLink = navigation.querySelector<HTMLAnchorElement>('[data-context-newer]');
        const olderLink = navigation.querySelector<HTMLAnchorElement>('[data-context-older]');
        const onlyMessage = navigation.querySelector<HTMLElement>('[data-context-only]');

        if (!currentUrl || !indexUrl || !contextLabel || !newerLink || !olderLink || !onlyMessage) return;

        const params = new URLSearchParams(window.location.search);
        const requestedScope = params.get('scope');
        const requestedValue = params.get('value')?.trim() || '';
        const validScopes: ReadingScope[] = ['year', 'category', 'tag'];
        const normalize = (value: string) => value.trim().toLocaleLowerCase('zh-CN');
        const normalizePath = (value: string) => new URL(value, window.location.origin).pathname.replace(/\/+$/, '/') || '/';
        const currentPath = normalizePath(currentUrl);

        let activeScope: ReadingScope = validScopes.includes(requestedScope as ReadingScope) && requestedValue
            ? requestedScope as ReadingScope
            : 'all';
        let activeValue = activeScope === 'all' ? '' : requestedValue;

        const belongsToScope = (post: NavigationPost, scope: ReadingScope, value: string) => {
            const normalizedValue = normalize(value);
            if (scope === 'year') return post.year === value;
            if (scope === 'category') return post.categories.some((category) => normalize(category) === normalizedValue);
            if (scope === 'tag') return post.tags.some((tag) => normalize(tag) === normalizedValue);
            return true;
        };

        const scopeName = (scope: ReadingScope, value: string) => {
            if (scope === 'year') return `${value} 年`;
            if (scope === 'category') return `种类 · ${value}`;
            if (scope === 'tag') return `标签 · ${value}`;
            return '全部文章';
        };

        const setLink = (
            link: HTMLAnchorElement,
            post: NavigationPost | undefined,
            titleSelector: string,
            dateSelector: string
        ) => {
            if (!post) {
                link.hidden = true;
                link.removeAttribute('href');
                return;
            }

            const target = new URL(post.permalink, window.location.origin);
            if (activeScope !== 'all') {
                target.searchParams.set('scope', activeScope);
                target.searchParams.set('value', activeValue);
            }
            link.href = `${target.pathname}${target.search}${target.hash}`;
            const title = link.querySelector<HTMLElement>(titleSelector);
            const date = link.querySelector<HTMLTimeElement>(dateSelector);
            if (title) title.textContent = post.title;
            if (date) {
                date.dateTime = post.date;
                date.textContent = post.date;
            }
            link.hidden = false;
        };

        fetch(indexUrl)
            .then((response) => {
                if (!response.ok) throw new Error('文章索引加载失败');
                return response.json() as Promise<NavigationPost[]>;
            })
            .then((posts) => {
                const allPosts = posts
                    .filter((post) => normalizePath(post.permalink) !== '/')
                    .sort((a, b) => b.timestamp - a.timestamp);
                let scopedPosts = allPosts.filter((post) => belongsToScope(post, activeScope, activeValue));
                let currentIndex = scopedPosts.findIndex((post) => normalizePath(post.permalink) === currentPath);

                if (currentIndex < 0) {
                    activeScope = 'all';
                    activeValue = '';
                    scopedPosts = allPosts;
                    currentIndex = scopedPosts.findIndex((post) => normalizePath(post.permalink) === currentPath);
                }
                if (currentIndex < 0) return;

                contextLabel.textContent = `当前阅读范围：${scopeName(activeScope, activeValue)} · 共 ${scopedPosts.length} 篇`;
                setLink(newerLink, scopedPosts[currentIndex - 1], '[data-context-newer-title]', '[data-context-newer-date]');
                setLink(olderLink, scopedPosts[currentIndex + 1], '[data-context-older-title]', '[data-context-older-date]');

                const hasNeighbor = !newerLink.hidden || !olderLink.hidden;
                onlyMessage.hidden = hasNeighbor;
                if (!hasNeighbor) onlyMessage.textContent = '这是当前阅读范围内唯一一篇文章。';
                navigation.hidden = false;
            })
            .catch(() => {
                navigation.hidden = true;
            });
    });
});
