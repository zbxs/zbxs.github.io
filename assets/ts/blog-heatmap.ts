window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll<HTMLElement>('[data-blog-heatmap]').forEach((widget) => {
        const select = widget.querySelector<HTMLSelectElement>('[data-heatmap-year-select]');
        const summary = widget.querySelector<HTMLElement>('[data-heatmap-summary]');
        const panels = widget.querySelectorAll<HTMLElement>('[data-heatmap-year]');

        if (!select || !summary || !panels.length) return;

        const showYear = () => {
            const selectedYear = select.value;
            const selectedOption = select.selectedOptions[0];
            const count = selectedOption?.dataset.count || '0';

            panels.forEach((panel) => {
                panel.hidden = panel.dataset.heatmapYear !== selectedYear;
            });
            summary.textContent = `${selectedYear} 年发布 ${count} 篇文章`;
        };

        select.addEventListener('change', showYear);
        showYear();
    });
});
