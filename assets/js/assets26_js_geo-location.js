// 文件名：geo-location.js
(function() {
    'use strict';
    
    // 智能地理位置检测
    async function detectLocation() {
        try {
            // 使用多个免费API作为备选方案
            const apis = [
                'https://ipapi.co/json/',
                'https://ipapi.com/json/',
                'https://ipinfo.io/json'
            ];
            
            let locationData = null;
            
            // 尝试每个API直到成功
            for (const api of apis) {
                try {
                    const response = await fetch(api);
                    if (response.ok) {
                        locationData = await response.json();
                        break;
                    }
                } catch (e) {
                    continue;
                }
            }
            
            if (!locationData) {
                throw new Error('All APIs failed');
            }
            
            return {
                location: generateLocationText(locationData),
                timezone: locationData.timezone || 'America/New_York'
            };
            
        } catch (error) {
            console.warn('Location detection failed:', error);
            return {
                location: 'In Washington',
                timezone: 'America/New_York'
            };
        }
    }
    
    // 智能生成地理位置文本
    function generateLocationText(data) {
        const { country_code, country_name, region, city } = data;
        
        // 过滤无效地区名
        const invalidRegions = [
            'northern', 'southern', 'eastern', 'western',
            'north', 'south', 'east', 'west',
            'northeast', 'northwest', 'southeast', 'southwest',
            'central', 'upper', 'lower', 'inner', 'outer'
        ];
        
        // 检查地区名是否有效
        function isValidRegion(regionName) {
            if (!regionName || regionName.length < 3) return false;
            const lowerRegion = regionName.toLowerCase();
            return !invalidRegions.some(invalid => lowerRegion.includes(invalid));
        }
        
        // 优先级：州名 > 城市名 > 国家名
        if (country_code === 'US' && isValidRegion(region)) {
            return `In ${region}`;
        }
        
        if (city && city.length > 3 && isValidRegion(city)) {
            return `In ${city}`;
        }
        
        if (isValidRegion(region)) {
            return `In ${region}`;
        }
        
        if (country_name && country_name !== 'United States') {
            return `In ${country_name}`;
        }
        
        return 'In Washington';
    }
    
    // 获取指定时区的当前时间
    function getCurrentTime(timezone) {
        try {
            const now = new Date();
            const options = {
                timeZone: timezone,
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            };
            
            const formatter = new Intl.DateTimeFormat('en-CA', options);
            const parts = formatter.formatToParts(now);
            
            const year = parts.find(part => part.type === 'year').value;
            const month = parts.find(part => part.type === 'month').value;
            const day = parts.find(part => part.type === 'day').value;
            const hour = parts.find(part => part.type === 'hour').value;
            const minute = parts.find(part => part.type === 'minute').value;
            const second = parts.find(part => part.type === 'second').value;
            
            // 获取月份英文名称
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                              'July', 'August', 'September', 'October', 'November', 'December'];
            const monthName = monthNames[parseInt(month) - 1];
            
            return {
                fullTime: `${year}-${month}-${day} ${hour}:${minute}:${second}`,
                month: monthName
            };
        } catch (error) {
            console.warn('Time formatting failed:', error);
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hour = String(now.getHours()).padStart(2, '0');
            const minute = String(now.getMinutes()).padStart(2, '0');
            const second = String(now.getSeconds()).padStart(2, '0');
            
            // 获取月份英文名称
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                              'July', 'August', 'September', 'October', 'November', 'December'];
            const monthName = monthNames[now.getMonth()];
            
            return {
                fullTime: `${year}-${month}-${day} ${hour}:${minute}:${second}`,
                month: monthName
            };
        }
    }

    // 更新页面内容
    function updatePageContent(data) {
        const { location, timezone } = data;
        const timeInfo = getCurrentTime(timezone);
        
        // 更新所有地理位置元素
        const selectors = [
            '[data-content-type="geo"]',
            '[data-attribute="regionName"]'
        ];
        
        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                element.textContent = location + ' ';
            });
        });
        
        // 更新月份显示元素
        const monthElements = document.querySelectorAll('[data-content-type="month"]');
        monthElements.forEach(element => {
            element.textContent = timeInfo.month;
        });
        
        // 更新完整时间显示元素（用于测试）
        const timeElements = document.querySelectorAll('[data-content-type="time"]');
        timeElements.forEach(element => {
            element.textContent = timeInfo.fullTime;
        });
        
        // 更新日期显示元素
        const dateElements = document.querySelectorAll('[data-content-type="date"]');
        dateElements.forEach(element => {
            const now = new Date();
            const options = {
                timeZone: timezone,
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            };
            
            try {
                const formatter = new Intl.DateTimeFormat('en-US', options);
                const formattedDate = formatter.format(now);
                element.textContent = formattedDate;
            } catch (error) {
                // 备选方案
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const month = monthNames[now.getMonth()];
                const day = now.getDate();
                const year = now.getFullYear();
                element.textContent = `${month} ${day}th, ${year}`;
            }
        });
        
        // 更新页面标题
        const currentTitle = document.title;
        if (currentTitle.includes('Washington')) {
            document.title = currentTitle.replace('Washington', location.replace('In ', ''));
        }
        
        console.log('Location updated to:', location);
        console.log('Time updated to:', timeInfo.fullTime);
    }
    
    // 主函数
    async function init() {
        const data = await detectLocation();
        updatePageContent(data);
    }
    
    // 页面加载完成后执行
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();