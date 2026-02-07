// Dashboard JavaScript
class ProductDashboard {
    constructor() {
        this.allProducts = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.sortConfig = { field: null, direction: 'asc' };

        this.initElements();
        this.attachEventListeners();
        this.loadProducts();
    }

    initElements() {
        this.searchInput = document.getElementById('searchInput');
        this.itemsPerPageSelect = document.getElementById('itemsPerPage');
        this.tableBody = document.getElementById('tableBody');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.currentPageSpan = document.getElementById('currentPage');
        this.totalPagesSpan = document.getElementById('totalPages');
        this.totalCountSpan = document.getElementById('totalCount');
        this.displayCountSpan = document.getElementById('displayCount');
        this.sortBtns = document.querySelectorAll('.sort-btn');
    }

    attachEventListeners() {
        // Search functionality
        this.searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Items per page
        this.itemsPerPageSelect.addEventListener('change', (e) => {
            this.itemsPerPage = parseInt(e.target.value);
            this.currentPage = 1;
            this.render();
        });

        // Pagination
        this.prevBtn.addEventListener('click', () => this.previousPage());
        this.nextBtn.addEventListener('click', () => this.nextPage());

        // Sorting
        this.sortBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleSort(e.target.dataset.sort);
            });
        });
    }

    async loadProducts() {
        try {
            const response = await fetch('/api/v1/products/getAll');
            const result = await response.json();

            if (result.success) {
                this.allProducts = result.data;
                this.filteredProducts = [...this.allProducts];
                this.totalCountSpan.textContent = this.allProducts.length;
                this.render();
            } else {
                this.showError('Không thể tải dữ liệu sản phẩm');
            }
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Lỗi khi tải dữ liệu: ' + error.message);
        }
    }

    handleSearch(searchTerm) {
        const term = searchTerm.toLowerCase();
        this.filteredProducts = this.allProducts.filter(product => {
            return product.title.toLowerCase().includes(term);
        });
        this.currentPage = 1;
        this.render();
    }

    handleSort(sortType) {
        const [field, direction] = sortType.split('-');

        // Toggle direction if clicking same field
        if (this.sortConfig.field === field) {
            this.sortConfig.direction = this.sortConfig.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortConfig.field = field;
            this.sortConfig.direction = direction;
        }

        this.sortProducts();
        this.currentPage = 1;
        this.render();
    }

    sortProducts() {
        this.filteredProducts.sort((a, b) => {
            let aVal, bVal;

            if (this.sortConfig.field === 'title') {
                aVal = a.title.toLowerCase();
                bVal = b.title.toLowerCase();
            } else if (this.sortConfig.field === 'price') {
                aVal = parseFloat(a.price) || 0;
                bVal = parseFloat(b.price) || 0;
            }

            if (aVal < bVal) {
                return this.sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aVal > bVal) {
                return this.sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }

    getPaginatedData() {
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return this.filteredProducts.slice(startIndex, endIndex);
    }

    getTotalPages() {
        return Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    }

    render() {
        const paginatedData = this.getPaginatedData();
        const totalPages = this.getTotalPages();

        // Update pagination info
        this.currentPageSpan.textContent = this.currentPage;
        this.totalPagesSpan.textContent = totalPages;
        this.displayCountSpan.textContent = paginatedData.length;

        // Render table rows
        this.tableBody.innerHTML = '';

        if (paginatedData.length === 0) {
            this.tableBody.innerHTML = `
                <tr class="loading">
                    <td colspan="6" style="text-align: center; padding: 20px;">
                        Không tìm thấy sản phẩm
                    </td>
                </tr>
            `;
            return;
        }

        paginatedData.forEach(product => {
            const row = document.createElement('tr');
            const categoryName = product.category ? 
                (typeof product.category === 'string' ? product.category : product.category.name) : 
                'N/A';
            
            row.innerHTML = `
                <td>${product.id}</td>
                <td>
                    <img src="${product.images ? product.images[0] : 'https://via.placeholder.com/80'}" 
                         alt="${product.title}" 
                         class="product-image"
                         onerror="this.src='https://via.placeholder.com/80'">
                </td>
                <td>${this.escapeHtml(product.title)}</td>
                <td>
                    <span class="description-cell" data-description="${this.escapeHtml(product.description || 'Không có mô tả')}">
                        ${this.truncateText(product.description || 'N/A', 30)}
                    </span>
                </td>
                <td class="price-cell">$${(parseFloat(product.price) || 0).toFixed(2)}</td>
                <td><span class="category-cell">${this.escapeHtml(categoryName)}</span></td>
            `;
            this.tableBody.appendChild(row);
        });

        // Update pagination buttons
        this.updatePaginationButtons(totalPages);
    }

    updatePaginationButtons(totalPages) {
        this.prevBtn.disabled = this.currentPage === 1;
        this.nextBtn.disabled = this.currentPage === totalPages || totalPages === 0;
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.render();
            this.scrollToTop();
        }
    }

    nextPage() {
        const totalPages = this.getTotalPages();
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.render();
            this.scrollToTop();
        }
    }

    scrollToTop() {
        document.querySelector('.table-wrapper').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    truncateText(text, maxLength) {
        if (text.length > maxLength) {
            return text.substring(0, maxLength) + '...';
        }
        return text;
    }

    showError(message) {
        this.tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 20px; color: red;">
                    ${message}
                </td>
            </tr>
        `;
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ProductDashboard();
});
