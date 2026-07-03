/* ==========================================================================
   AuraFit JS Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const unitMetric = document.getElementById("unit-metric");
    const unitImperial = document.getElementById("unit-imperial");
    
    const genderMale = document.getElementById("gender-male");
    const genderFemale = document.getElementById("gender-female");
    
    const heightInputContainer = document.getElementById("height-input-container");
    const heightSlider = document.getElementById("height-slider");
    const heightNumber = document.getElementById("height-number");
    const heightFt = document.getElementById("height-ft");
    const heightIn = document.getElementById("height-in");
    const heightValueText = document.getElementById("height-value-text");
    
    const weightSlider = document.getElementById("weight-slider");
    const weightNumber = document.getElementById("weight-number");
    const weightValueText = document.getElementById("weight-value-text");
    
    const ageSlider = document.getElementById("age-slider");
    const ageNumber = document.getElementById("age-number");
    const ageValueText = document.getElementById("age-value-text");
    
    const activityLevel = document.getElementById("activity-level");
    const btnSave = document.getElementById("btn-save");
    
    // Result displays
    const bmiValueDisplay = document.getElementById("bmi-value-display");
    const bmiBadge = document.getElementById("bmi-badge");
    const bmiDescriptionText = document.getElementById("bmi-description-text");
    const gaugeFillArc = document.getElementById("gauge-fill-arc");
    const gaugeNeedle = document.getElementById("gauge-needle");
    
    const healthyWeightRange = document.getElementById("healthy-weight-range");
    const bodyFatPercent = document.getElementById("body-fat-percent");
    const bodyFatCategory = document.getElementById("body-fat-category");
    const bmrValue = document.getElementById("bmr-value");
    const tdeeValue = document.getElementById("tdee-value");
    
    // History elements
    const historyList = document.getElementById("history-list");
    const chartWrapper = document.getElementById("chart-wrapper");
    
    // Application State Variables
    let currentSystem = "metric"; // metric or imperial
    let historyData = [];

    // Initialize application
    init();

    function init() {
        loadHistory();
        setupEventListeners();
        calculateAll();
        renderHistory();
    }

    // Load history from localStorage
    function loadHistory() {
        const stored = localStorage.getItem("aurafit_history");
        if (stored) {
            try {
                historyData = JSON.parse(stored);
            } catch (e) {
                historyData = [];
            }
        }
    }

    // Save history to localStorage
    function saveHistory() {
        localStorage.setItem("aurafit_history", JSON.stringify(historyData));
        renderHistory();
    }

    // Set up Input Event Listeners
    function setupEventListeners() {
        // Unit toggle
        unitMetric.addEventListener("change", () => handleUnitChange("metric"));
        unitImperial.addEventListener("change", () => handleUnitChange("imperial"));

        // Gender changes
        genderMale.addEventListener("change", calculateAll);
        genderFemale.addEventListener("change", calculateAll);

        // Height links
        linkSliderAndNumber(heightSlider, heightNumber, () => {
            updateHeightLabel();
            calculateAll();
        });
        heightFt.addEventListener("input", calculateAll);
        heightIn.addEventListener("input", calculateAll);

        // Weight links
        linkSliderAndNumber(weightSlider, weightNumber, () => {
            updateWeightLabel();
            calculateAll();
        });

        // Age links
        linkSliderAndNumber(ageSlider, ageNumber, () => {
            updateAgeLabel();
            calculateAll();
        });

        // Activity changes
        activityLevel.addEventListener("change", calculateAll);

        // Save button
        btnSave.addEventListener("click", saveCurrentRecord);
    }

    // Utility function to sync inputs
    function linkSliderAndNumber(slider, numberInput, callback) {
        slider.addEventListener("input", (e) => {
            numberInput.value = e.target.value;
            callback();
        });
        numberInput.addEventListener("input", (e) => {
            let val = parseFloat(e.target.value);
            const min = parseFloat(slider.min);
            const max = parseFloat(slider.max);
            
            if (isNaN(val)) return;
            if (val < min) val = min;
            if (val > max) val = max;
            
            slider.value = val;
            callback();
        });
    }

    // Update labels and values on Unit switching
    function handleUnitChange(system) {
        if (currentSystem === system) return;
        currentSystem = system;

        const metricElements = document.querySelectorAll(".metric-only");
        const imperialElements = document.querySelectorAll(".imperial-only");

        if (system === "metric") {
            // Show metric heights, hide imperial heights
            metricElements.forEach(el => el.style.display = "flex");
            imperialElements.forEach(el => el.style.display = "none");

            // Convert Weight from Lbs to Kg
            const lbs = parseFloat(weightNumber.value);
            const kg = Math.round(lbs / 2.20462262 * 10) / 10;
            
            weightSlider.min = "30";
            weightSlider.max = "180";
            weightSlider.step = "0.5";
            weightSlider.value = kg;
            weightNumber.value = kg;

            // Convert height feet/inches to cm
            const ft = parseInt(heightFt.value) || 0;
            const inch = parseInt(heightIn.value) || 0;
            const cm = Math.round((ft * 12 + inch) * 2.54);
            
            heightSlider.value = cm;
            heightNumber.value = cm;
        } else {
            // Show imperial heights, hide metric heights
            metricElements.forEach(el => el.style.display = "none");
            imperialElements.forEach(el => el.style.display = "flex");

            // Convert Weight from Kg to Lbs
            const kg = parseFloat(weightNumber.value);
            const lbs = Math.round(kg * 2.20462262 * 10) / 10;

            weightSlider.min = "60";
            weightSlider.max = "400";
            weightSlider.step = "1";
            weightSlider.value = lbs;
            weightNumber.value = lbs;

            // Convert cm to feet/inches
            const cm = parseFloat(heightNumber.value);
            const totalInches = cm / 2.54;
            const ft = Math.floor(totalInches / 12);
            const inch = Math.round(totalInches % 12);

            heightFt.value = ft;
            heightIn.value = inch >= 12 ? 11 : inch;
        }

        updateHeightLabel();
        updateWeightLabel();
        calculateAll();
    }

    // Label Update Helpers
    function updateHeightLabel() {
        if (currentSystem === "metric") {
            heightValueText.textContent = `${heightNumber.value} cm`;
        } else {
            heightValueText.textContent = `${heightFt.value}'${heightIn.value}"`;
        }
    }

    function updateWeightLabel() {
        if (currentSystem === "metric") {
            weightValueText.textContent = `${weightNumber.value} kg`;
        } else {
            weightValueText.textContent = `${weightNumber.value} lbs`;
        }
    }

    function updateAgeLabel() {
        ageValueText.textContent = `${ageNumber.value} ปี`;
    }

    // MAIN CALCULATION FUNCTION
    function calculateAll() {
        // 1. Gather inputs
        const age = parseInt(ageNumber.value) || 25;
        const gender = genderMale.checked ? "male" : "female";
        const activity = activityLevel.value;

        let weightKg = 0;
        let heightCm = 0;

        if (currentSystem === "metric") {
            weightKg = parseFloat(weightNumber.value) || 65;
            heightCm = parseFloat(heightNumber.value) || 170;
        } else {
            const lbs = parseFloat(weightNumber.value) || 143;
            weightKg = lbs * 0.45359237;

            const ft = parseInt(heightFt.value) || 5;
            const inch = parseInt(heightIn.value) || 7;
            heightCm = (ft * 12 + inch) * 2.54;
        }

        if (heightCm <= 0 || weightKg <= 0) return;

        // 2. BMI Calculation
        const heightMeters = heightCm / 100;
        const bmi = weightKg / (heightMeters * heightMeters);
        const roundedBmi = Math.round(bmi * 10) / 10;

        // 3. Update BMI Showcase Gauge
        updateBmiGauge(roundedBmi);

        // 4. Healthy Weight Range (Target BMI 18.5 - 22.9 for Asian/Standard healthy range)
        const minWeightKg = 18.5 * (heightMeters * heightMeters);
        const maxWeightKg = 22.9 * (heightMeters * heightMeters);
        
        if (currentSystem === "metric") {
            healthyWeightRange.textContent = `${Math.round(minWeightKg * 10) / 10} - ${Math.round(maxWeightKg * 10) / 10} kg`;
        } else {
            const minLbs = minWeightKg * 2.20462262;
            const maxLbs = maxWeightKg * 2.20462262;
            healthyWeightRange.textContent = `${Math.round(minLbs)} - ${Math.round(maxLbs)} lbs`;
        }

        // 5. Body Fat Percentage Estimation (Deurenberg Formula)
        // Body Fat % = (1.20 * BMI) + (0.23 * Age) - (10.8 * Gender) - 5.4  (Gender Male = 1, Female = 0)
        const genderVal = gender === "male" ? 1 : 0;
        let bodyFat = (1.20 * bmi) + (0.23 * age) - (10.8 * genderVal) - 5.4;
        bodyFat = Math.max(2, Math.round(bodyFat * 10) / 10); // Keep positive
        
        bodyFatPercent.textContent = `${bodyFat}%`;
        
        // Categorize Body Fat
        let fatCat = "";
        if (gender === "male") {
            if (bodyFat < 6) fatCat = "ไขมันต่ำมาก (Essential Fat)";
            else if (bodyFat < 14) fatCat = "นักกีฬา / ลีนมาก (Athletes)";
            else if (bodyFat < 18) fatCat = "สมส่วน (Fitness)";
            else if (bodyFat < 25) fatCat = "ปกติ (Average)";
            else fatCat = "ไขมันสูงเกินเกณฑ์ (Obese)";
        } else {
            if (bodyFat < 14) fatCat = "ไขมันต่ำมาก (Essential Fat)";
            else if (bodyFat < 21) fatCat = "นักกีฬา / ลีนมาก (Athletes)";
            else if (bodyFat < 25) fatCat = "สมส่วน (Fitness)";
            else if (bodyFat < 32) fatCat = "ปกติ (Average)";
            else fatCat = "ไขมันสูงเกินเกณฑ์ (Obese)";
        }
        bodyFatCategory.textContent = fatCat;

        // 6. BMR Calculation (Mifflin-St Jeor Equation)
        let bmr = 0;
        if (gender === "male") {
            bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
        } else {
            bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
        }
        const roundedBmr = Math.round(bmr);
        bmrValue.textContent = `${roundedBmr.toLocaleString()} kcal`;

        // 7. TDEE Calculation
        const activityMultipliers = {
            sedentary: 1.2,
            light: 1.375,
            moderate: 1.55,
            active: 1.725,
            extreme: 1.9
        };
        const multiplier = activityMultipliers[activity] || 1.375;
        const tdee = Math.round(roundedBmr * multiplier);
        tdeeValue.textContent = `${tdee.toLocaleString()} kcal`;
    }

    // Gauge visualization update
    function updateBmiGauge(bmi) {
        bmiValueDisplay.textContent = bmi.toFixed(1);

        // Map BMI (15 to 35) to Gauge Angle (-90 to +90 degrees)
        const minBmi = 15;
        const maxBmi = 35;
        let percent = (bmi - minBmi) / (maxBmi - minBmi);
        percent = Math.max(0, Math.min(1, percent)); // Clamp 0 to 1

        // Rotate needle from -90deg to +90deg
        const needleAngle = -90 + (percent * 180);
        gaugeNeedle.style.transform = `translate(100px, 110px) rotate(${needleAngle}deg)`;

        // Fill Arc dashoffset
        // Stroke dasharray is 251.2
        const strokeLength = 251.2;
        const dashOffset = strokeLength * (1 - percent);
        gaugeFillArc.style.strokeDashoffset = dashOffset;

        // Categorize BMI and update colors
        let category = "";
        let color = "";
        let desc = "";

        if (bmi < 18.5) {
            category = "น้ำหนักน้อยกว่าเกณฑ์ (Underweight)";
            color = "var(--color-blue)";
            desc = "ดัชนีมวลกายของคุณค่อนข้างต่ำกว่ามาตรฐาน ควรปรึกษานักโภชนาการเพื่อเพิ่มปริมาณสารอาหารที่มีประโยชน์และพลังงานที่ร่างกายต้องการ";
        } else if (bmi >= 18.5 && bmi < 23) {
            category = "น้ำหนักปกติ สุขภาพดี (Normal)";
            color = "var(--color-green)";
            desc = "ยินดีด้วย! คุณมีดัชนีมวลกายอยู่ในเกณฑ์สุขภาพดี ควรเน้นออกกำลังกายสม่ำเสมอและรับประทานอาหารให้หลากหลายเพื่อรักษาสมดุลนี้ไว้";
        } else if (bmi >= 23 && bmi < 25) {
            category = "น้ำหนักเกิน / เริ่มท้วม (Overweight)";
            color = "var(--color-yellow)";
            desc = "คุณอยู่ในเกณฑ์น้ำหนักเกินมาตรฐานเล็กน้อย มีความเสี่ยงต่อการเกิดโรคไม่ติดต่อเรื้อรัง ควรเริ่มควบคุมปริมาณแคลอรีและออกกำลังกายเพิ่มขึ้น";
        } else if (bmi >= 25 && bmi < 30) {
            category = "อ้วนระดับ 1 (Obese Class 1)";
            color = "var(--color-red)";
            desc = "ระดับ BMI ของคุณจัดอยู่ในภาวะอ้วนระดับแรก ซึ่งส่งผลเสียต่อหลอดเลือดและหัวใจ แนะนำให้ปรับพฤติกรรมการบริโภคอาหารและลดของทอด ของหวาน";
        } else {
            category = "อ้วนระดับ 2 (Obese Class 2)";
            color = "var(--color-red)";
            desc = "ดัชนีมวลกายสูงในเกณฑ์อ้วนมาก มีความเสี่ยงสูงมากต่อภาวะแทรกซ้อนของโรคต่าง ๆ เช่น ความดันและเบาหวาน แนะนำให้เข้าพบแพทย์ผู้เชี่ยวชาญเพื่อรับคำปรึกษา";
        }

        bmiBadge.textContent = category;
        bmiBadge.style.backgroundColor = color.replace("var", "rgba").replace(")", ", 0.15)");
        bmiBadge.style.borderColor = color;
        bmiBadge.style.color = "#ffffff";
        
        bmiDescriptionText.textContent = desc;
    }

    // Save Health Record into history data
    function saveCurrentRecord() {
        const age = parseInt(ageNumber.value) || 25;
        const gender = genderMale.checked ? "Male" : "Female";
        
        let weightKg = 0;
        let heightCm = 0;

        if (currentSystem === "metric") {
            weightKg = parseFloat(weightNumber.value) || 65;
            heightCm = parseFloat(heightNumber.value) || 170;
        } else {
            const lbs = parseFloat(weightNumber.value) || 143;
            weightKg = lbs * 0.45359237;

            const ft = parseInt(heightFt.value) || 5;
            const inch = parseInt(heightIn.value) || 7;
            heightCm = (ft * 12 + inch) * 2.54;
        }

        const heightMeters = heightCm / 100;
        const bmi = weightKg / (heightMeters * heightMeters);
        const roundedBmi = Math.round(bmi * 10) / 10;
        const roundedWeight = Math.round(weightKg * 10) / 10;

        // Body fat estimation
        const genderVal = gender === "Male" ? 1 : 0;
        let bodyFat = (1.20 * bmi) + (0.23 * age) - (10.8 * genderVal) - 5.4;
        bodyFat = Math.max(2, Math.round(bodyFat * 10) / 10);

        const newRecord = {
            id: Date.now().toString(),
            date: new Date().toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit", year: "numeric" }),
            timestamp: Date.now(),
            weight: roundedWeight,
            bmi: roundedBmi,
            bodyFat: bodyFat
        };

        historyData.unshift(newRecord);
        // Keep max 10 records for history
        if (historyData.length > 10) {
            historyData.pop();
        }
        
        saveHistory();
        
        // Add subtle feedback animation
        btnSave.textContent = "บันทึกเรียบร้อย!";
        btnSave.style.background = "var(--gradient-emerald)";
        setTimeout(() => {
            btnSave.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                บันทึกข้อมูล
            `;
            btnSave.style.background = "var(--gradient-purple)";
        }, 1500);
    }

    // Delete Record
    window.deleteRecord = function(id) {
        historyData = historyData.filter(item => item.id !== id);
        saveHistory();
    };

    // Render History table and trends chart
    function renderHistory() {
        // 1. Render Table
        if (historyData.length === 0) {
            historyList.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-row-msg">ไม่มีประวัติการบันทึกข้อมูล</td>
                </tr>
            `;
        } else {
            historyList.innerHTML = historyData.map(item => `
                <tr id="row-${item.id}">
                    <td>${item.date}</td>
                    <td>${item.weight} kg</td>
                    <td><span class="history-bmi-val">${item.bmi}</span></td>
                    <td>${item.bodyFat}%</td>
                    <td class="actions-col">
                        <button class="btn-delete" onclick="deleteRecord('${item.id}')" title="ลบข้อมูล">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                        </button>
                    </td>
                </tr>
            `).join("");
        }

        // 2. Render SVG Chart
        drawSvgChart();
    }

    // Custom Interactive SVG Chart Generator
    function drawSvgChart() {
        if (historyData.length < 2) {
            chartWrapper.innerHTML = `
                <div class="no-data-chart" id="chart-placeholder">
                    <span>ต้องการข้อมูลอย่างน้อย 2 รายการเพื่อวาดกราฟแนวโน้ม</span>
                </div>
            `;
            return;
        }

        // Reverse a copy of data for correct chronological chart display (left to right)
        const chronData = [...historyData].reverse();

        const width = 500;
        const height = 200;
        const paddingLeft = 45;
        const paddingRight = 45;
        const paddingTop = 20;
        const paddingBottom = 30;

        const chartWidth = width - paddingLeft - paddingRight;
        const chartHeight = height - paddingTop - paddingBottom;

        // Min-Max values for scaling
        const bmis = chronData.map(d => d.bmi);
        const weights = chronData.map(d => d.weight);

        const maxBmi = Math.max(...bmis) + 1.5;
        const minBmi = Math.max(10, Math.min(...bmis) - 1.5);
        const maxWeight = Math.max(...weights) + 5;
        const minWeight = Math.max(20, Math.min(...weights) - 5);

        // Date X axis division
        const pointsCount = chronData.length;
        const stepX = chartWidth / (pointsCount - 1);

        // Helper to convert data values to SVG coords
        const getBmiY = (bmi) => paddingTop + chartHeight - ((bmi - minBmi) / (maxBmi - minBmi)) * chartHeight;
        const getWeightY = (weight) => paddingTop + chartHeight - ((weight - minWeight) / (maxWeight - minWeight)) * chartHeight;

        // Generate lines/circles coords
        let bmiPoints = "";
        let weightPoints = "";
        let gridLines = "";
        let circlesHtml = "";
        let hoverTriggerHtml = "";
        let datesHtml = "";

        chronData.forEach((d, i) => {
            const x = paddingLeft + i * stepX;
            const bmiY = getBmiY(d.bmi);
            const weightY = getWeightY(d.weight);

            bmiPoints += `${x},${bmiY} `;
            weightPoints += `${x},${weightY} `;

            // Y-axis grid helper lines
            gridLines += `<line x1="${x}" y1="${paddingTop}" x2="${x}" y2="${paddingTop + chartHeight}" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1.5" />`;

            // Display Dates below points
            // Format dates slightly shorter
            const shortDate = d.date.substring(0, 5);
            datesHtml += `
                <text x="${x}" y="${height - 8}" fill="var(--text-muted)" font-size="9" font-weight="600" text-anchor="middle">
                    ${shortDate}
                </text>
            `;

            // Circles
            circlesHtml += `
                <circle cx="${x}" cy="${bmiY}" r="4" fill="var(--primary)" stroke="#ffffff" stroke-width="2" />
                <circle cx="${x}" cy="${weightY}" r="4" fill="#06b6d4" stroke="#ffffff" stroke-width="2" />
            `;

            // Hover trigger hotspots
            hoverTriggerHtml += `
                <g class="chart-point-group" data-date="${d.date}" data-weight="${d.weight}" data-bmi="${d.bmi}" data-fat="${d.bodyFat}" style="cursor: pointer;">
                    <rect x="${x - stepX/2}" y="${paddingTop}" width="${stepX}" height="${chartHeight}" fill="transparent" 
                          onmouseover="showChartTooltip(event, '${d.date}', ${d.weight}, ${d.bmi}, ${d.bodyFat})" 
                          onmouseout="hideChartTooltip()" />
                </g>
            `;
        });

        // Add tooltip element container
        let tooltip = document.getElementById("chart-custom-tooltip");
        if (!tooltip) {
            tooltip = document.createElement("div");
            tooltip.id = "chart-custom-tooltip";
            tooltip.className = "chart-tooltip";
            document.body.appendChild(tooltip);
        }

        // Horizontal Gridlines (3 levels)
        const gridYLevels = [0, 0.5, 1];
        let horizontalGridHtml = "";
        gridYLevels.forEach(lvl => {
            const y = paddingTop + lvl * chartHeight;
            horizontalGridHtml += `
                <line x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1.5" />
            `;
        });

        const svgContent = `
            <svg viewBox="0 0 ${width} ${height}" class="chart-svg-elem" style="width: 100%; height: 100%;">
                <!-- Horizontal Grid Lines -->
                ${horizontalGridHtml}
                
                <!-- Vertical Grid Lines -->
                ${gridLines}

                <!-- Lines -->
                <polyline fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${bmiPoints.trim()}" />
                <polyline fill="none" stroke="#06b6d4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${weightPoints.trim()}" />

                <!-- Points -->
                ${circlesHtml}

                <!-- Dates -->
                ${datesHtml}

                <!-- Interactive hotspots -->
                ${hoverTriggerHtml}
            </svg>
        `;

        chartWrapper.innerHTML = svgContent;
    }

    // Tooltip trigger functions exposed globally for SVG markup inline attributes
    window.showChartTooltip = function(e, date, weight, bmi, fat) {
        const tooltip = document.getElementById("chart-custom-tooltip");
        if (!tooltip) return;

        tooltip.innerHTML = `
            <div style="font-weight: 700; margin-bottom: 4px; color: #ffffff;">วันที่ ${date}</div>
            <div style="color: #06b6d4;">น้ำหนัก: <strong style="color: #ffffff;">${weight} kg</strong></div>
            <div style="color: var(--primary);">BMI: <strong style="color: #ffffff;">${bmi}</strong></div>
            <div style="color: #10b981;">ไขมัน: <strong style="color: #ffffff;">${fat}%</strong></div>
        `;
        
        tooltip.style.display = "block";
        tooltip.style.left = `${e.pageX + 15}px`;
        tooltip.style.top = `${e.pageY - 70}px`;
    };

    window.hideChartTooltip = function() {
        const tooltip = document.getElementById("chart-custom-tooltip");
        if (tooltip) {
            tooltip.style.display = "none";
        }
    };
});
