// ========================================
// Wi-Fi Dashboard - Interactive Script
// ========================================

// Chart instances
let bandwidthChart, signalChart, pingChart, packetLossChart, channelChart, resourceChart, detailedBandwidthChart;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCharts();
    initInteractions();
    initDevicesTable();
    initLogsTable();
    startRealtimeUpdates();
});

// ========================================
// Navigation System
// ========================================

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            contentSections.forEach(section => section.classList.remove('active'));
            
            // Add active class to clicked item
            item.classList.add('active');
            
            // Get section ID and activate it
            const sectionId = item.getAttribute('data-section');
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.add('active');
                
                // Trigger chart resize on section change
                setTimeout(() => {
                    Object.values(chartInstances).forEach(chart => {
                        if (chart) {
                            try {
                                chart.resize();
                            } catch (e) {
                                // Chart might not be initialized yet
                            }
                        }
                    });
                }, 100);
            }
        });
    });
}

// Store chart instances for management
const chartInstances = {};

// ========================================
// Chart Initialization
// ========================================

function initCharts() {
    // Bandwidth Usage Chart
    const bandwidthCtx = document.getElementById('bandwidthChart');
    if (bandwidthCtx) {
        bandwidthChart = new Chart(bandwidthCtx, {
            type: 'line',
            data: {
                labels: generateTimeLabels(24),
                datasets: [
                    {
                        label: 'Download',
                        data: generateRandomData(24, 100, 200),
                        borderColor: '#00f7ff',
                        backgroundColor: 'rgba(0, 247, 255, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointRadius: 4,
                        pointBackgroundColor: '#00f7ff',
                        pointBorderColor: '#0f172a',
                        pointBorderWidth: 2,
                        pointHoverRadius: 6,
                    },
                    {
                        label: 'Upload',
                        data: generateRandomData(24, 40, 80),
                        borderColor: '#00ff88',
                        backgroundColor: 'rgba(0, 255, 136, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointRadius: 4,
                        pointBackgroundColor: '#00ff88',
                        pointBorderColor: '#0f172a',
                        pointBorderWidth: 2,
                        pointHoverRadius: 6,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#cbd5e1',
                            font: { size: 12, weight: '500' },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(0, 247, 255, 0.3)',
                        borderWidth: 1,
                        displayColors: true,
                        usePointStyle: true
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(148, 163, 184, 0.1)', drawBorder: false },
                        ticks: { color: '#94a3b8', font: { size: 11 } }
                    },
                    y: {
                        grid: { color: 'rgba(148, 163, 184, 0.1)', drawBorder: false },
                        ticks: {
                            color: '#94a3b8',
                            font: { size: 11 },
                            callback: (value) => value + ' Mbps'
                        }
                    }
                }
            }
        });
        chartInstances.bandwidth = bandwidthChart;
    }

    // Signal Chart (Mini)
    const signalCtx = document.getElementById('signalChart');
    if (signalCtx) {
        signalChart = new Chart(signalCtx, {
            type: 'line',
            data: {
                labels: ['12h', '18h', '24h'],
                datasets: [{
                    data: [85, 92, 95],
                    borderColor: '#00f7ff',
                    backgroundColor: 'rgba(0, 247, 255, 0.1)',
                    borderWidth: 1,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { display: false } },
                scales: {
                    x: { display: false },
                    y: { display: false, beginAtZero: true, max: 100 }
                }
            }
        });
        chartInstances.signal = signalChart;
    }

    // Ping Response Times
    const pingCtx = document.getElementById('pingChart');
    if (pingCtx) {
        pingChart = new Chart(pingCtx, {
            type: 'bar',
            data: {
                labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
                datasets: [{
                    label: 'Latency (ms)',
                    data: [18, 22, 15, 28, 24, 20],
                    backgroundColor: 'rgba(0, 247, 255, 0.3)',
                    borderColor: '#00f7ff',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: true, labels: { color: '#cbd5e1', font: { size: 12 } } },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(0, 247, 255, 0.3)',
                        borderWidth: 1,
                        callbacks: { label: (ctx) => ctx.parsed.y + ' ms' }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(148, 163, 184, 0.1)' },
                        ticks: { color: '#94a3b8', font: { size: 11 }, callback: (v) => v + ' ms' },
                        beginAtZero: true
                    },
                    x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } }
                }
            }
        });
        chartInstances.ping = pingChart;
    }

    // Packet Loss Chart
    const packetLossCtx = document.getElementById('packetLossChart');
    if (packetLossCtx) {
        packetLossChart = new Chart(packetLossCtx, {
            type: 'doughnut',
            data: {
                labels: ['No Loss', 'Lost Packets'],
                datasets: [{
                    data: [99.8, 0.2],
                    backgroundColor: ['#00ff88', '#ff6b6b'],
                    borderColor: '#0f172a',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#cbd5e1', font: { size: 12 }, padding: 16 }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(0, 247, 255, 0.3)',
                        borderWidth: 1,
                        callbacks: { label: (ctx) => ctx.label + ': ' + ctx.parsed + '%' }
                    }
                }
            }
        });
        chartInstances.packetLoss = packetLossChart;
    }

    // Channel Utilization
    const channelCtx = document.getElementById('channelChart');
    if (channelCtx) {
        channelChart = new Chart(channelCtx, {
            type: 'radar',
            data: {
                labels: ['Channel 1', 'Channel 6', 'Channel 11', 'Channel 36', 'Channel 44'],
                datasets: [{
                    label: 'Utilization %',
                    data: [65, 78, 42, 88, 54],
                    borderColor: '#00f7ff',
                    backgroundColor: 'rgba(0, 247, 255, 0.1)',
                    borderWidth: 2,
                    pointBackgroundColor: '#00f7ff',
                    pointBorderColor: '#0f172a',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#cbd5e1', font: { size: 12 } } },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1'
                    }
                },
                scales: {
                    r: {
                        grid: { color: 'rgba(148, 163, 184, 0.1)' },
                        ticks: { color: '#94a3b8', font: { size: 10 } },
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
        chartInstances.channel = channelChart;
    }

    // CPU & Memory Usage
    const resourceCtx = document.getElementById('resourceChart');
    if (resourceCtx) {
        resourceChart = new Chart(resourceCtx, {
            type: 'line',
            data: {
                labels: ['12am', '3am', '6am', '9am', '12pm', '3pm', '6pm', '9pm'],
                datasets: [
                    {
                        label: 'CPU Usage',
                        data: [12, 15, 18, 25, 30, 28, 22, 18],
                        borderColor: '#00f7ff',
                        backgroundColor: 'rgba(0, 247, 255, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Memory Usage',
                        data: [45, 48, 50, 55, 60, 58, 52, 48],
                        borderColor: '#a78bfa',
                        backgroundColor: 'rgba(167, 139, 250, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { labels: { color: '#cbd5e1', font: { size: 12 } } },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(0, 247, 255, 0.3)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        grid: { color: 'rgba(148, 163, 184, 0.1)' },
                        ticks: { color: '#94a3b8', font: { size: 11 }, callback: (v) => v + '%' }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        grid: { drawOnChartArea: false },
                        ticks: { color: '#94a3b8', font: { size: 11 }, callback: (v) => v + '%' }
                    },
                    x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } }
                }
            }
        });
        chartInstances.resource = resourceChart;
    }

    // Detailed Bandwidth Chart
    const detailedCtx = document.getElementById('detailedBandwidthChart');
    if (detailedCtx) {
        detailedBandwidthChart = new Chart(detailedCtx, {
            type: 'line',
            data: {
                labels: generateTimeLabels(48),
                datasets: [
                    {
                        label: 'Download',
                        data: generateRandomData(48, 80, 180),
                        borderColor: '#00f7ff',
                        backgroundColor: 'rgba(0, 247, 255, 0.05)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointRadius: 0,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'Upload',
                        data: generateRandomData(48, 30, 70),
                        borderColor: '#00ff88',
                        backgroundColor: 'rgba(0, 255, 136, 0.05)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointRadius: 0,
                        pointHoverRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: { color: '#cbd5e1', font: { size: 12, weight: '500' }, padding: 20 }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(0, 247, 255, 0.3)',
                        borderWidth: 1
                    }
                },
                scales: {
                    x: { grid: { color: 'rgba(148, 163, 184, 0.1)' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
                    y: {
                        grid: { color: 'rgba(148, 163, 184, 0.1)' },
                        ticks: { color: '#94a3b8', font: { size: 11 }, callback: (v) => v + ' Mbps' }
                    }
                }
            }
        });
        chartInstances.detailedBandwidth = detailedBandwidthChart;
    }

    // Time filter buttons
    document.querySelectorAll('.time-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.time-filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Update chart data based on selected range
            updateBandwidthChart(btn.getAttribute('data-range'));
        });
    });
}

// ========================================
// Data Generation Utilities
// ========================================

function generateTimeLabels(count) {
    const labels = [];
    for (let i = 0; i < count; i++) {
        labels.push(`${String(Math.floor(i / 2)).padStart(2, '0')}:${(i % 2) * 30}`);
    }
    return labels;
}

function generateRandomData(count, min, max) {
    return Array.from({ length: count }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}

function updateBandwidthChart(range) {
    if (!bandwidthChart) return;
    
    let dataPoints = 24;
    if (range === '7d') dataPoints = 168;
    if (range === '30d') dataPoints = 720;
    
    bandwidthChart.data.labels = generateTimeLabels(dataPoints);
    bandwidthChart.data.datasets[0].data = generateRandomData(dataPoints, 100, 200);
    bandwidthChart.data.datasets[1].data = generateRandomData(dataPoints, 40, 80);
    bandwidthChart.update();
}

// ========================================
// Devices Table
// ========================================

function initDevicesTable() {
    const devices = [
        { icon: '🖥️', name: 'Admin-Desktop', ip: '192.168.1.105', band: '5 GHz', signal: 4, speed: '95 Mbps', uptime: '48h 32m' },
        { icon: '📱', name: 'iPhone 15 Pro', ip: '192.168.1.108', band: '5 GHz', signal: 5, speed: '120 Mbps', uptime: '12h 15m' },
        { icon: '💻', name: 'MacBook Air', ip: '192.168.1.112', band: '2.4 GHz', signal: 4, speed: '85 Mbps', uptime: '8h 42m' },
        { icon: '📺', name: 'Smart TV', ip: '192.168.1.115', band: '5 GHz', signal: 3, speed: '50 Mbps', uptime: '96h 10m' },
        { icon: '⌚', name: 'Apple Watch', ip: '192.168.1.118', band: '2.4 GHz', signal: 4, speed: '5 Mbps', uptime: '2h 30m' },
        { icon: '🎮', name: 'PlayStation 5', ip: '192.168.1.120', band: '5 GHz', signal: 5, speed: '150 Mbps', uptime: '18h 22m' },
        { icon: '🔊', name: 'Sonos Speaker', ip: '192.168.1.122', band: '2.4 GHz', signal: 3, speed: '8 Mbps', uptime: '240h 05m' },
        { icon: '💡', name: 'Smart Lights', ip: '192.168.1.125', band: '2.4 GHz', signal: 2, speed: '2 Mbps', uptime: '144h 18m' }
    ];

    const tableBody = document.getElementById('devicesTableBody');
    if (!tableBody) return;

    devices.forEach(device => {
        const row = document.createElement('div');
        row.className = 'table-row';
        
        const signalBars = Array.from({ length: device.signal }, () => '▮').join('');
        
        row.innerHTML = `
            <div class="col-icon">${device.icon}</div>
            <div class="col-name">${device.name}</div>
            <div class="col-ip">${device.ip}</div>
            <div class="col-band">${device.band}</div>
            <div class="col-signal"><div class="signal-bars" style="--bars: ${device.signal};"></div></div>
            <div class="col-speed">${device.speed}</div>
            <div class="col-uptime">${device.uptime}</div>
            <div class="col-action">
                <button class="btn-secondary" style="padding: 4px 8px; font-size: 11px;">Details</button>
            </div>
        `;
        
        tableBody.appendChild(row);
    });
}

// ========================================
// Logs Table
// ========================================

function initLogsTable() {
    const logs = [
        { type: 'critical', icon: '⚠️', title: 'High Bandwidth Usage', message: 'Network usage exceeded 80% on 5 GHz', time: '2 min ago' },
        { type: 'warning', icon: 'ℹ️', title: 'Device Connection Failed', message: 'Guest-Printer failed to connect (3 attempts)', time: '15 min ago' },
        { type: 'info', icon: '✓', title: 'Firmware Updated', message: 'Primary router updated to v3.2.1', time: '1 hour ago' },
        { type: 'info', icon: 'ℹ️', title: 'New Device Connected', message: 'iPad Pro connected from unknown location', time: '3 hours ago' },
        { type: 'info', icon: '📡', title: 'Channel Optimization', message: 'Automatic channel optimization completed', time: '5 hours ago' },
        { type: 'warning', icon: '⚠️', title: 'Signal Interference', message: '2.4 GHz band experiencing interference', time: '6 hours ago' },
        { type: 'info', icon: '✓', title: 'Backup Completed', message: 'Network configuration backup created', time: '12 hours ago' }
    ];

    const logsList = document.getElementById('logsList');
    if (!logsList) return;

    logs.forEach(log => {
        const item = document.createElement('div');
        item.className = `alert-item ${log.type}`;
        item.innerHTML = `
            <div class="alert-icon">${log.icon}</div>
            <div class="alert-content">
                <p class="alert-title">${log.title}</p>
                <p class="alert-message">${log.message}</p>
                <span class="alert-time">${log.time}</span>
            </div>
            <button class="alert-action">View</button>
        `;
        logsList.appendChild(item);
    });
}

// ========================================
// Interactions & Effects
// ========================================

function initInteractions() {
    // Card hover effects
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-2px)';
        });
        
        card.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0)';
        });
    });

    // KPI card animations
    document.querySelectorAll('.kpi-card').forEach((card, index) => {
        card.style.animation = `fadeIn 0.5s ease-out ${index * 0.1}s both`;
    });

    // Alert dismiss buttons
    document.querySelectorAll('.alert-action').forEach(btn => {
        btn.addEventListener('click', function () {
            const alert = this.closest('.alert-item');
            alert.style.animation = 'fadeOut 0.3s ease-out forwards';
            setTimeout(() => alert.remove(), 300);
        });
    });

    // Search functionality
    const searchBox = document.querySelector('.search-box input');
    if (searchBox) {
        searchBox.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            // Search implementation
            console.log('Searching for:', query);
        });
    }
}

// ========================================
// Real-time Updates Simulation
// ========================================

function startRealtimeUpdates() {
    setInterval(() => {
        // Update KPI values with slight variations
        updateKPICards();
        
        // Update charts with new data
        if (bandwidthChart) {
            bandwidthChart.data.datasets[0].data.shift();
            bandwidthChart.data.datasets[0].data.push(Math.random() * 100 + 100);
            bandwidthChart.data.datasets[1].data.shift();
            bandwidthChart.data.datasets[1].data.push(Math.random() * 40 + 40);
            bandwidthChart.update('none');
        }
    }, 5000);
}

function updateKPICards() {
    // Simulate real-time value changes
    const signalValue = document.querySelector('.kpi-value');
    if (signalValue && signalValue.textContent.includes('dBm')) {
        const currentValue = parseInt(signalValue.textContent);
        const newValue = currentValue + Math.random() * 4 - 2;
        signalValue.textContent = Math.round(newValue) + ' dBm';
    }
}

// ========================================
// Utility Functions
// ========================================

// Fade out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(20px); }
    }
`;
document.head.appendChild(style);

// Responsive chart handling
window.addEventListener('resize', () => {
    Object.values(chartInstances).forEach(chart => {
        if (chart && chart.resize) {
            setTimeout(() => chart.resize(), 200);
        }
    });
});

// ========================================
// Advanced Features
// ========================================

// Network particle animation
function initParticleAnimation() {
    const canvas = document.createElement('canvas');
    canvas.className = 'network-particles';
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }
        
        draw() {
            ctx.fillStyle = 'rgba(0, 247, 255, 0.3)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// Initialize on page load
window.addEventListener('load', () => {
    // Optional: Uncomment to enable particle animation
    // initParticleAnimation();
    
    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';
});

// ========================================
// Export/Print Functionality
// ========================================

function exportDashboard() {
    const element = document.querySelector('.main-content');
    const opt = {
        margin: 10,
        filename: 'wifi-dashboard.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'landscape', unit: 'mm', format: 'a4' }
    };
    // Note: requires html2pdf library
    // html2pdf().set(opt).save();
}

// ========================================
// Accessibility Enhancements
// ========================================

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.tooltip').forEach(t => t.style.display = 'none');
    }
});

// ========================================
// Performance Monitoring
// ========================================

console.log('%c WiFi Command Center v2.1.0 ', 'background: #00f7ff; color: #0f172a; font-weight: bold; padding: 4px 8px; border-radius: 4px;');
console.log('%c Dashboard initialized successfully ', 'color: #00ff88; font-weight: bold;');
