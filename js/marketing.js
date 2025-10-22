// Navigation and Tab Management for Sanj Business Manager
class NavigationManager {
    constructor() {
        this.currentTab = 'dashboard';
        this.tabHistory = ['dashboard'];
        this.isInitialized = false;
        this.init();
    }

    init() {
        this.setupTabListeners();
        this.setupMobileNavigation();
        this.setupTabButtons();
        this.showTab('dashboard');
        this.isInitialized = true;
        console.log('🧭 Navigation Manager initialized');
    }

    setupTabListeners() {
        // Desktop sidebar items
        const sidebarItems = document.querySelectorAll('.sidebar-item');
        sidebarItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const tab = e.currentTarget.getAttribute('data-tab');
                if (tab) {
                    this.showTab(tab);
                }
            });
        });

        // Mobile navigation items
        const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
        mobileNavItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const tab = e.currentTarget.getAttribute('data-tab');
                if (tab) {
                    this.showTab(tab);
                    this.closeMobileNav();
                }
            });
        });

        // Add keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.altKey) {
                switch(e.key) {
                    case '1':
                        e.preventDefault();
                        this.showTab('dashboard');
                        break;
                    case '2':
                        e.preventDefault();
                        this.showTab('products');
                        break;
                    case '3':
                        e.preventDefault();
                        this.showTab('stocks');
                        break;
                    case '4':
                        e.preventDefault();
                        this.showTab('finance');
                        break;
                    case '5':
                        e.preventDefault();
                        this.showTab('marketing');
                        break;
                    case '6':
                        e.preventDefault();
                        this.showTab('debts');
                        break;
                    case '7':
                        e.preventDefault();
                        this.showTab('reports');
                        break;
                }
            }
        });

        // Handle browser back/forward buttons
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.tab) {
                this.showTab(e.state.tab);
            }
        });
    }

    setupTabButtons() {
        // Add product button
        const addProductBtn = document.getElementById('add-product-btn');
        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => {
                this.showAddProductModal();
            });
        }

        // New sale button
        const newSaleBtn = document.getElementById('new-sale-btn');
        if (newSaleBtn) {
            newSaleBtn.addEventListener('click', () => {
                this.showNewSaleModal();
            });
        }

        // Add customer button
        const addCustomerBtn = document.getElementById('add-customer-btn');
        if (addCustomerBtn) {
            addCustomerBtn.addEventListener('click', () => {
                this.showAddCustomerModal();
            });
        }

        // Add debt button
        const addDebtBtn = document.getElementById('add-debt-btn');
        if (addDebtBtn) {
            addDebtBtn.addEventListener('click', () => {
                this.showAddDebtModal();
            });
        }
    }

    setupMobileNavigation() {
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        const mobileNav = document.getElementById('mobile-nav');
        const mobileClose = document.getElementById('mobile-close');

        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', () => {
                this.openMobileNav();
            });
        }

        if (mobileClose) {
            mobileClose.addEventListener('click', () => {
                this.closeMobileNav();
            });
        }

        // Close mobile nav when clicking on overlay
        if (mobileNav) {
            mobileNav.addEventListener('click', (e) => {
                if (e.target === mobileNav) {
                    this.closeMobileNav();
                }
            });
        }

        // Close mobile nav on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMobileNav();
            }
        });
    }

    openMobileNav() {
        const mobileNav = document.getElementById('mobile-nav');
        if (mobileNav) {
            mobileNav.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeMobileNav() {
        const mobileNav = document.getElementById('mobile-nav');
        if (mobileNav) {
            mobileNav.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    showTab(tabName) {
        if (this.currentTab === tabName) return;

        console.log(`🔄 Switching to tab: ${tabName}`);
        
        // Hide all tabs
        this.hideAllTabs();
        
        // Deactivate all navigation items
        this.deactivateAllNavItems();

        // Show selected tab
        const selectedTab = document.getElementById(`${tabName}-tab`);
        if (selectedTab) {
            selectedTab.classList.add('active');
            this.animateTabTransition(selectedTab);
        }

        // Activate selected navigation items
        this.activateNavItems(tabName);

        // Update current tab and history
        this.currentTab = tabName;
        this.addToHistory(tabName);

        // Load tab-specific data
        this.loadTabData(tabName);

        // Update browser history
        this.updateBrowserHistory(tabName);

        // Dispatch custom event
        this.dispatchTabChangeEvent(tabName);

        // Update document title
        this.updateDocumentTitle(tabName);
    }

    hideAllTabs() {
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(tab => {
            tab.classList.remove('active');
        });
    }

    deactivateAllNavItems() {
        // Desktop sidebar
        const sidebarItems = document.querySelectorAll('.sidebar-item');
        sidebarItems.forEach(item => {
            item.classList.remove('active');
        });

        // Mobile navigation
        const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
        mobileNavItems.forEach(item => {
            item.classList.remove('active');
        });
    }

    activateNavItems(tabName) {
        // Desktop sidebar
        const desktopNavItem = document.querySelector(`.sidebar-item[data-tab="${tabName}"]`);
        if (desktopNavItem) {
            desktopNavItem.classList.add('active');
        }

        // Mobile navigation
        const mobileNavItem = document.querySelector(`.mobile-nav-item[data-tab="${tabName}"]`);
        if (mobileNavItem) {
            mobileNavItem.classList.add('active');
        }
    }

    animateTabTransition(tabElement) {
        // Add animation class
        tabElement.style.opacity = '0';
        tabElement.style.transform = 'translateY(20px)';
        
        // Trigger animation
        requestAnimationFrame(() => {
            tabElement.style.transition = 'all 0.3s ease-out';
            tabElement.style.opacity = '1';
            tabElement.style.transform = 'translateY(0)';
            
            // Remove transition after animation completes
            setTimeout(() => {
                tabElement.style.transition = '';
            }, 300);
        });
    }

    addToHistory(tabName) {
        // Remove if already in history
        this.tabHistory = this.tabHistory.filter(tab => tab !== tabName);
        
        // Add to beginning of history
        this.tabHistory.unshift(tabName);
        
        // Keep only last 5 items
        if (this.tabHistory.length > 5) {
            this.tabHistory.pop();
        }
    }

    updateBrowserHistory(tabName) {
        const state = { tab: tabName };
        const title = this.getTabTitle(tabName);
        const url = `#${tabName}`;
        
        window.history.pushState(state, title, url);
    }

    updateDocumentTitle(tabName) {
        document.title = this.getTabTitle(tabName);
    }

    getTabTitle(tabName) {
        const titles = {
            'dashboard': 'Dashboard - Sanj Business Manager',
            'products': 'Products Management - Sanj Business Manager',
            'stocks': 'Stock Management - Sanj Business Manager',
            'finance': 'Financial Management - Sanj Business Manager',
            'marketing': 'Marketing & Campaigns - Sanj Business Manager',
            'debts': 'Debts & Receivables - Sanj Business Manager',
            'reports': 'Reports & Analytics - Sanj Business Manager'
        };
        return titles[tabName] || 'Sanj Business Manager';
    }

    dispatchTabChangeEvent(tabName) {
        const event = new CustomEvent('tabChanged', {
            detail: {
                previousTab: this.tabHistory[1] || 'dashboard',
                currentTab: tabName,
                tabHistory: [...this.tabHistory]
            }
        });
        window.dispatchEvent(event);
    }

    async loadTabData(tabName) {
        // Show loading state
        this.showLoadingState(tabName);

        try {
            switch (tabName) {
                case 'dashboard':
                    await this.loadDashboardData();
                    break;
                case 'products':
                    await this.loadProductsData();
                    break;
                case 'stocks':
                    await this.loadStocksData();
                    break;
                case 'finance':
                    await this.loadFinanceData();
                    break;
                case 'marketing':
                    await this.loadMarketingData();
                    break;
                case 'debts':
                    await this.loadDebtsData();
                    break;
                case 'reports':
                    await this.loadReportsData();
                    break;
            }
        } catch (error) {
            console.error(`Error loading ${tabName} data:`, error);
            this.showErrorState(tabName, error.message);
        } finally {
            this.hideLoadingState(tabName);
        }
    }

    async loadDashboardData() {
        console.log('📊 Loading dashboard data...');
        
        // Simulate API call delay
        await this.simulateDelay(1000);
        
        // Update dashboard stats with real data
        this.updateDashboardStats();
        
        // Load recent activity
        this.loadRecentActivity();
        
        // Load alerts
        this.loadAlerts();
    }

    async loadProductsData() {
        console.log('📦 Loading products data...');
        
        await this.simulateDelay(800);
        
        const productsList = document.getElementById('products-list');
        if (productsList) {
            if (!window.authManager || !window.authManager.isLoggedIn) {
                this.showEmptyState('products-list', 
                    'Authentication Required', 
                    'Please login to manage your products');
                return;
            }

            // Sample products data
            const sampleProducts = [
                {
                    id: 'P001',
                    name: 'Paracetamol 500mg',
                    category: 'Pain Relief',
                    brand: 'MediCorp',
                    price: 120,
                    cost: 80,
                    margin: 50,
                    status: 'Active'
                },
                {
                    id: 'P002',
                    name: 'Amoxicillin 250mg',
                    category: 'Antibiotics',
                    brand: 'PharmaHealth',
                    price: 85,
                    cost: 60,
                    margin: 42,
                    status: 'Active'
                },
                {
                    id: 'P003',
                    name: 'Vitamin C Tablets',
                    category: 'Supplements',
                    brand: 'NutraLife',
                    price: 250,
                    cost: 180,
                    margin: 39,
                    status: 'Active'
                },
                {
                    id: 'P004',
                    name: 'Insulin Syringes',
                    category: 'Diabetic Care',
                    brand: 'SafePoint',
                    price: 450,
                    cost: 320,
                    margin: 41,
                    status: 'Low Stock'
                }
            ];

            this.renderProductsList(sampleProducts);
        }
    }

    async loadStocksData() {
        console.log('📊 Loading stocks data...');
        
        await this.simulateDelay(700);
        
        const stocksList = document.getElementById('stocks-list');
        if (stocksList) {
            if (!window.authManager || !window.authManager.isLoggedIn) {
                this.showEmptyState('stocks-list',
                    'Authentication Required',
                    'Please login to view stock levels');
                return;
            }

            // Sample stocks data
            const sampleStocks = [
                {
                    id: 'P001',
                    name: 'Paracetamol 500mg',
                    currentStock: 45,
                    minStock: 10,
                    maxStock: 200,
                    status: 'In Stock',
                    lastRestocked: '2024-01-10'
                },
                {
                    id: 'P002',
                    name: 'Amoxicillin 250mg',
                    currentStock: 8,
                    minStock: 15,
                    maxStock: 100,
                    status: 'Low Stock',
                    lastRestocked: '2024-01-05'
                },
                {
                    id: 'P003',
                    name: 'Vitamin C Tablets',
                    currentStock: 125,
                    minStock: 20,
                    maxStock: 300,
                    status: 'In Stock',
                    lastRestocked: '2024-01-12'
                },
                {
                    id: 'P004',
                    name: 'Insulin Syringes',
                    currentStock: 5,
                    minStock: 25,
                    maxStock: 150,
                    status: 'Critical',
                    lastRestocked: '2024-01-08'
                }
            ];

            this.renderStocksList(sampleStocks);
        }
    }

    async loadFinanceData() {
        console.log('💰 Loading finance data...');
        
        await this.simulateDelay(600);
        
        const financeList = document.getElementById('finance-list');
        if (financeList) {
            if (!window.authManager || !window.authManager.isLoggedIn) {
                this.showEmptyState('finance-list',
                    'Authentication Required',
                    'Please login to view financial data');
                return;
            }

            // Sample finance data
            const sampleFinance = {
                revenue: 1245800,
                expenses: 856000,
                profit: 389800,
                cashFlow: 245600,
                accounts: [
                    { name: 'Cash in Hand', balance: 150000 },
                    { name: 'Bank Account', balance: 856000 },
                    { name: 'Digital Wallet', balance: 45600 }
                ]
            };

            this.renderFinanceData(sampleFinance);
        }
    }

    async loadMarketingData() {
        console.log('📢 Loading marketing data...');
        
        await this.simulateDelay(500);
        
        const marketingList = document.getElementById('marketing-list');
        if (marketingList) {
            if (!window.authManager || !window.authManager.isLoggedIn) {
                this.showEmptyState('marketing-list',
                    'Authentication Required',
                    'Please login to view marketing campaigns');
                return;
            }

            // Sample marketing data
            const sampleCampaigns = [
                {
                    id: 'M001',
                    name: 'Winter Health Campaign',
                    type: 'Email Marketing',
                    status: 'Active',
                    budget: 50000,
                    spent: 32500,
                    leads: 245,
                    startDate: '2024-01-01',
                    endDate: '2024-01-31'
                },
                {
                    id: 'M002',
                    name: 'Social Media Promotion',
                    type: 'Social Media',
                    status: 'Completed',
                    budget: 25000,
                    spent: 24800,
                    leads: 189,
                    startDate: '2023-12-15',
                    endDate: '2023-12-31'
                }
            ];

            this.renderMarketingData(sampleCampaigns);
        }
    }

    async loadDebtsData() {
        console.log('📋 Loading debts data...');
        
        await this.simulateDelay(650);
        
        const debtsList = document.getElementById('debts-list');
        if (debtsList) {
            if (!window.authManager || !window.authManager.isLoggedIn) {
                this.showEmptyState('debts-list',
                    'Authentication Required',
                    'Please login to manage debts');
                return;
            }

            // Sample debts data
            const sampleDebts = [
                {
                    id: 'D001',
                    customer: 'Rajesh Kumar',
                    amount: 25000,
                    dueDate: '2024-01-20',
                    status: 'Pending',
                    daysOverdue: 5,
                    contact: '+91 98765 43210'
                },
                {
                    id: 'D002',
                    customer: 'Amit Patel',
                    amount: 15000,
                    dueDate: '2024-01-25',
                    status: 'Pending',
                    daysOverdue: 0,
                    contact: '+91 98765 43212'
                },
                {
                    id: 'D003',
                    customer: 'Sun Pharma Distributors',
                    amount: 75000,
                    dueDate: '2024-02-10',
                    status: 'Pending',
                    daysOverdue: 0,
                    contact: '+91 98765 43215'
                }
            ];

            this.renderDebtsList(sampleDebts);
        }
    }

    async loadReportsData() {
        console.log('📈 Loading reports data...');
        
        await this.simulateDelay(550);
        
        const reportsList = document.getElementById('reports-list');
        if (reportsList) {
            if (!window.authManager || !window.authManager.isLoggedIn) {
                this.showEmptyState('reports-list',
                    'Authentication Required',
                    'Please login to view reports');
                return;
            }

            // Sample reports data
            const sampleReports = {
                salesReport: {
                    total: 1245800,
                    growth: 12.5,
                    topProducts: ['Paracetamol', 'Vitamin C', 'Amoxicillin']
                },
                inventoryReport: {
                    totalValue: 856000,
                    lowStockItems: 8,
                    outOfStock: 2
                },
                financialReport: {
                    revenue: 1245800,
                    expenses: 856000,
                    netProfit: 389800
                }
            };

            this.renderReportsData(sampleReports);
        }
    }

    // Render methods for each tab
    renderProductsList(products) {
        const container = document.getElementById('products-list');
        if (!container) return;

        container.innerHTML = products.map(product => `
            <div class="data-item product-item">
                <div class="data-item-header">
                    <div class="data-item-title">${product.name}</div>
                    <span class="badge ${product.status === 'Active' ? 'success' : 'warning'}">${product.status}</span>
                </div>
                <div class="data-item-content">
                    <div class="product-details">
                        <div class="detail-group">
                            <span class="detail-label">Category:</span>
                            <span class="detail-value">${product.category}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Brand:</span>
                            <span class="detail-value">${product.brand}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Price:</span>
                            <span class="detail-value currency-inr">${product.price}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Margin:</span>
                            <span class="detail-value">${product.margin}%</span>
                        </div>
                    </div>
                </div>
                <div class="data-item-actions">
                    <button class="btn btn-sm btn-outline" onclick="navigationManager.editProduct('${product.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="navigationManager.viewProduct('${product.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderStocksList(stocks) {
        const container = document.getElementById('stocks-list');
        if (!container) return;

        container.innerHTML = stocks.map(stock => `
            <div class="data-item stock-item">
                <div class="data-item-header">
                    <div class="data-item-title">${stock.name}</div>
                    <span class="badge ${
                        stock.status === 'In Stock' ? 'success' : 
                        stock.status === 'Low Stock' ? 'warning' : 'critical'
                    }">${stock.status}</span>
                </div>
                <div class="data-item-content">
                    <div class="stock-details">
                        <div class="detail-group">
                            <span class="detail-label">Current Stock:</span>
                            <span class="detail-value">${stock.currentStock} units</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Min Stock:</span>
                            <span class="detail-value">${stock.minStock} units</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Last Restocked:</span>
                            <span class="detail-value">${stock.lastRestocked}</span>
                        </div>
                    </div>
                    <div class="stock-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(stock.currentStock / stock.maxStock) * 100}%"></div>
                        </div>
                        <span class="progress-text">${stock.currentStock}/${stock.maxStock}</span>
                    </div>
                </div>
                <div class="data-item-actions">
                    <button class="btn btn-sm btn-primary" onclick="navigationManager.restockProduct('${stock.id}')">
                        <i class="fas fa-plus"></i> Restock
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderFinanceData(finance) {
        const container = document.getElementById('finance-list');
        if (!container) return;

        container.innerHTML = `
            <div class="finance-overview">
                <div class="finance-stats">
                    <div class="finance-stat">
                        <h3>Total Revenue</h3>
                        <p class="stat-value currency-inr">${finance.revenue}</p>
                    </div>
                    <div class="finance-stat">
                        <h3>Total Expenses</h3>
                        <p class="stat-value currency-inr">${finance.expenses}</p>
                    </div>
                    <div class="finance-stat">
                        <h3>Net Profit</h3>
                        <p class="stat-value currency-inr">${finance.profit}</p>
                    </div>
                    <div class="finance-stat">
                        <h3>Cash Flow</h3>
                        <p class="stat-value currency-inr">${finance.cashFlow}</p>
                    </div>
                </div>
                
                <div class="accounts-section">
                    <h3>Account Balances</h3>
                    <div class="accounts-list">
                        ${finance.accounts.map(account => `
                            <div class="account-item">
                                <span class="account-name">${account.name}</span>
                                <span class="account-balance currency-inr">${account.balance}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    renderMarketingData(campaigns) {
        const container = document.getElementById('marketing-list');
        if (!container) return;

        container.innerHTML = campaigns.map(campaign => `
            <div class="data-item campaign-item">
                <div class="data-item-header">
                    <div class="data-item-title">${campaign.name}</div>
                    <span class="badge ${campaign.status === 'Active' ? 'success' : 'warning'}">${campaign.status}</span>
                </div>
                <div class="data-item-content">
                    <div class="campaign-details">
                        <div class="detail-group">
                            <span class="detail-label">Type:</span>
                            <span class="detail-value">${campaign.type}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Budget:</span>
                            <span class="detail-value currency-inr">${campaign.budget}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Spent:</span>
                            <span class="detail-value currency-inr">${campaign.spent}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Leads Generated:</span>
                            <span class="detail-value">${campaign.leads}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Duration:</span>
                            <span class="detail-value">${campaign.startDate} to ${campaign.endDate}</span>
                        </div>
                    </div>
                </div>
                <div class="data-item-actions">
                    <button class="btn btn-sm btn-outline" onclick="navigationManager.viewCampaign('${campaign.id}')">
                        <i class="fas fa-chart-line"></i> Analytics
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderDebtsList(debts) {
        const container = document.getElementById('debts-list');
        if (!container) return;

        container.innerHTML = debts.map(debt => `
            <div class="data-item debt-item">
                <div class="data-item-header">
                    <div class="data-item-title">${debt.customer}</div>
                    <span class="badge ${
                        debt.daysOverdue > 0 ? 'critical' : 'warning'
                    }">${debt.daysOverdue > 0 ? `${debt.daysOverdue} days overdue` : 'Pending'}</span>
                </div>
                <div class="data-item-content">
                    <div class="debt-details">
                        <div class="detail-group">
                            <span class="detail-label">Amount:</span>
                            <span class="detail-value currency-inr">${debt.amount}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Due Date:</span>
                            <span class="detail-value">${debt.dueDate}</span>
                        </div>
                        <div class="detail-group">
                            <span class="detail-label">Contact:</span>
                            <span class="detail-value">${debt.contact}</span>
                        </div>
                    </div>
                </div>
                <div class="data-item-actions">
                    <button class="btn btn-sm btn-primary" onclick="navigationManager.collectDebt('${debt.id}')">
                        <i class="fas fa-money-bill-wave"></i> Collect
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="navigationManager.contactCustomer('${debt.id}')">
                        <i class="fas fa-phone"></i> Contact
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderReportsData(reports) {
        const container = document.getElementById('reports-list');
        if (!container) return;

        container.innerHTML = `
            <div class="reports-overview">
                <div class="report-section">
                    <h3>Sales Performance</h3>
                    <div class="report-stats">
                        <div class="report-stat">
                            <span class="stat-label">Total Sales</span>
                            <span class="stat-value currency-inr">${reports.salesReport.total}</span>
                            <span class="stat-growth positive">+${reports.salesReport.growth}%</span>
                        </div>
                        <div class="report-stat">
                            <span class="stat-label">Top Products</span>
                            <span class="stat-value">${reports.salesReport.topProducts.join(', ')}</span>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>Inventory Status</h3>
                    <div class="report-stats">
                        <div class="report-stat">
                            <span class="stat-label">Total Inventory Value</span>
                            <span class="stat-value currency-inr">${reports.inventoryReport.totalValue}</span>
                        </div>
                        <div class="report-stat">
                            <span class="stat-label">Low Stock Items</span>
                            <span class="stat-value">${reports.inventoryReport.lowStockItems}</span>
                        </div>
                        <div class="report-stat">
                            <span class="stat-label">Out of Stock</span>
                            <span class="stat-value">${reports.inventoryReport.outOfStock}</span>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>Financial Summary</h3>
                    <div class="report-stats">
                        <div class="report-stat">
                            <span class="stat-label">Revenue</span>
                            <span class="stat-value currency-inr">${reports.financialReport.revenue}</span>
                        </div>
                        <div class="report-stat">
                            <span class="stat-label">Expenses</span>
                            <span class="stat-value currency-inr">${reports.financialReport.expenses}</span>
                        </div>
                        <div class="report-stat">
                            <span class="stat-label">Net Profit</span>
                            <span class="stat-value currency-inr">${reports.financialReport.netProfit}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Utility methods
    showLoadingState(tabName) {
        const container = document.getElementById(`${tabName}-list`);
        if (container) {
            container.innerHTML = `
                <div class="loading">
                    <div class="loading-spinner"></div>
                    <p>Loading ${tabName} data...</p>
                </div>
            `;
        }
    }

    hideLoadingState(tabName) {
        // Loading state is automatically replaced when data renders
    }

    showEmptyState(containerId, title, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📊</div>
                    <h3>${title}</h3>
                    <p>${message}</p>
                </div>
            `;
        }
    }

    showErrorState(tabName, error) {
        const container = document.getElementById(`${tabName}-list`);
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">❌</div>
                    <h3>Error Loading Data</h3>
                    <p>${error}</p>
                    <button class="btn btn-primary" onclick="navigationManager.loadTabData('${tabName}')">
                        <i class="fas fa-redo"></i> Try Again
                    </button>
                </div>
            `;
        }
    }

    simulateDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    updateDashboardStats() {
        // Update dashboard statistics
        const stats = {
            totalProducts: 156,
            lowStock: 8,
            todaySales: 12458,
            totalCustomers: 458,
            pendingDebts: 3,
            activeCampaigns: 2
        };

        // Update stat cards
        document.getElementById('total-products').textContent = stats.totalProducts;
        document.getElementById('low-stock').textContent = stats.lowStock;
        document.getElementById('today-sales').textContent = `₹${stats.todaySales.toLocaleString()}`;
        document.getElementById('total-customers').textContent = stats.totalCustomers;
    }

    loadRecentActivity() {
        // Load recent activity data
        console.log('Loading recent activity...');
    }

    loadAlerts() {
        // Load alert data
        console.log('Loading alerts...');
    }

    // Action methods for buttons
    showAddProductModal() {
        alert('Add Product modal would open here');
        // Implement modal logic
    }

    showNewSaleModal() {
        alert('New Sale modal would open here');
        // Implement modal logic
    }

    showAddCustomerModal() {
        alert('Add Customer modal would open here');
        // Implement modal logic
    }

    showAddDebtModal() {
        alert('Add Debt modal would open here');
        // Implement modal logic
    }

    editProduct(productId) {
        console.log('Editing product:', productId);
        // Implement edit logic
    }

    viewProduct(productId) {
        console.log('Viewing product:', productId);
        // Implement view logic
    }

    restockProduct(productId) {
        console.log('Restocking product:', productId);
        // Implement restock logic
    }

    viewCampaign(campaignId) {
        console.log('Viewing campaign analytics:', campaignId);
        // Implement analytics logic
    }

    collectDebt(debtId) {
        console.log('Collecting debt:', debtId);
        // Implement debt collection logic
    }

    contactCustomer(debtId) {
        console.log('Contacting customer for debt:', debtId);
        // Implement contact logic
    }
}

// Initialize Navigation Manager
const navigationManager = new NavigationManager();

// Make it available globally
window.navigationManager = navigationManager;

// Tab change event listener
window.addEventListener('tabChanged', (event) => {
    console.log('Tab changed:', event.detail);
});