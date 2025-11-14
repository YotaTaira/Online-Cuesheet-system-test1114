// キューシート情報入力システム - メインJavaScript

// グローバル状態管理
const appState = {
    currentTab: 0,
    reelCount: 0,
    blockCount: 0,
    formData: {}
};

// ページ読み込み時の初期化
document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeNavigation();
    initializeDateValidation();
    initializeReelManagement();
    initializeBlockManagement();
    initializeFormSubmission();
    updateProgressBar();
});

// タブ切り替え機能の初期化
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach((button, index) => {
        button.addEventListener('click', () => {
            switchTab(index);
        });
    });
}

// タブ切り替え処理
function switchTab(index) {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    // すべてのタブを非アクティブ化
    tabButtons.forEach(btn => {
        btn.classList.remove('border-blue-600', 'text-blue-600');
        btn.classList.add('border-transparent', 'text-gray-500');
    });

    tabContents.forEach(content => {
        content.classList.add('hidden');
    });

    // 選択されたタブをアクティブ化
    tabButtons[index].classList.remove('border-transparent', 'text-gray-500');
    tabButtons[index].classList.add('border-blue-600', 'text-blue-600');
    tabContents[index].classList.remove('hidden');

    // 現在のタブを更新
    appState.currentTab = index;
    updateProgressBar();

    // ページトップにスクロール
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ナビゲーションボタンの初期化
function initializeNavigation() {
    // 次へボタン
    document.querySelectorAll('.next-button').forEach(button => {
        button.addEventListener('click', (e) => {
            if (validateCurrentTab()) {
                if (appState.currentTab < 5) {
                    switchTab(appState.currentTab + 1);
                }
            }
        });
    });

    // 前へボタン
    document.querySelectorAll('.prev-button').forEach(button => {
        button.addEventListener('click', () => {
            if (appState.currentTab > 0) {
                switchTab(appState.currentTab - 1);
            }
        });
    });

    // プログレスバーのステップクリック
    document.querySelectorAll('.progress-step').forEach(step => {
        step.addEventListener('click', () => {
            const stepIndex = parseInt(step.dataset.step);
            switchTab(stepIndex);
        });
    });
}

// プログレスバーの更新
function updateProgressBar() {
    const steps = document.querySelectorAll('.progress-step');
    
    steps.forEach((step, index) => {
        step.classList.remove('active', 'completed');
        
        if (index < appState.currentTab) {
            step.classList.add('completed');
        } else if (index === appState.currentTab) {
            step.classList.add('active');
        }
    });
}

// 現在のタブのバリデーション
function validateCurrentTab() {
    const currentTabContent = document.querySelectorAll('.tab-content')[appState.currentTab];
    const requiredFields = currentTabContent.querySelectorAll('[required]');
    
    let isValid = true;
    const errors = [];

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.classList.add('border-red-500');
            
            // エラーメッセージを表示
            const label = field.previousElementSibling?.textContent || 'このフィールド';
            errors.push(`${label}は必須項目です`);
        } else {
            field.classList.remove('border-red-500');
        }
    });

    if (!isValid) {
        showNotification('入力エラー', errors.join('\n'), 'error');
    }

    return isValid;
}

// 日付バリデーションの初期化（過去日入力不可）
function initializeDateValidation() {
    const cuesheetDelivery = document.getElementById('cuesheet-delivery');
    const materialDelivery = document.getElementById('material-delivery');
    
    // 現在の日時を取得（ローカルタイムゾーン）
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const minDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    
    if (cuesheetDelivery) {
        cuesheetDelivery.min = minDateTime;
        cuesheetDelivery.addEventListener('change', (e) => {
            if (e.target.value && e.target.value < minDateTime) {
                showNotification('日付エラー', '過去の日時は選択できません', 'error');
                e.target.value = '';
            }
        });
    }
    
    if (materialDelivery) {
        materialDelivery.min = minDateTime;
        materialDelivery.addEventListener('change', (e) => {
            if (e.target.value && e.target.value < minDateTime) {
                showNotification('日付エラー', '過去の日時は選択できません', 'error');
                e.target.value = '';
            }
        });
    }
}

// リール情報管理の初期化
function initializeReelManagement() {
    const addReelButton = document.getElementById('add-reel');
    
    if (addReelButton) {
        addReelButton.addEventListener('click', () => {
            addReelRow();
        });
    }
    
    // 削除ボタンのイベントリスナー設定
    setupReelDeleteButtons();
}

// リール削除ボタンのイベントリスナー設定
function setupReelDeleteButtons() {
    const deleteButtons = document.querySelectorAll('.delete-reel-row');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const row = this.closest('.reel-row');
            const reelTableBody = document.getElementById('reel-table-body');
            
            // 最低1行は残す
            if (reelTableBody.querySelectorAll('.reel-row').length > 1) {
                row.remove();
                renumberReels();
            } else {
                showNotification('削除不可', 'リールは最低1つ必要です', 'warning');
            }
        });
    });
}

// リール行の追加
function addReelRow() {
    const reelTableBody = document.getElementById('reel-table-body');
    const currentReelCount = reelTableBody.querySelectorAll('.reel-row').length;
    const newReelNo = currentReelCount + 1;
    
    const newRow = document.createElement('div');
    newRow.className = 'reel-row grid grid-cols-12 gap-2 px-4 py-3 border-b border-gray-200 hover:bg-teal-50 transition items-center';
    newRow.dataset.reelNo = newReelNo;
    
    newRow.innerHTML = `
        <div class="col-span-1 text-center font-semibold text-gray-600">${newReelNo}</div>
        <div class="col-span-2">
            <div class="flex gap-1">
                <input type="text" value="XSD" class="w-16 px-2 py-2 rounded border-2 border-gray-300 text-sm text-center" placeholder="XSD">
                <span class="self-center">-</span>
                <input type="text" value="${String(newReelNo).padStart(4, '0')}" class="w-16 px-2 py-2 rounded border-2 border-gray-300 text-sm text-center" placeholder="0001">
            </div>
        </div>
        <div class="col-span-2">
            <div class="flex gap-1">
                <input type="text" value="XSD" class="w-16 px-2 py-2 rounded border-2 border-gray-300 text-sm text-center" placeholder="XSD">
                <span class="self-center">-</span>
                <input type="text" value="${String(newReelNo + 1).padStart(4, '0')}" class="w-16 px-2 py-2 rounded border-2 border-gray-300 text-sm text-center" placeholder="0002">
            </div>
        </div>
        <div class="col-span-2">
            <select class="w-full px-2 py-2 rounded border-2 border-gray-300 text-sm">
                <option value="元" selected>元</option>
                <option value="枝">枝</option>
            </select>
        </div>
        <div class="col-span-1">
            <input type="text" value="01500000" class="w-full px-2 py-2 rounded border-2 border-teal-300 focus:border-teal-500 text-sm text-center font-mono" placeholder="01500000">
        </div>
        <div class="col-span-2">
            <div class="flex gap-1 items-center">
                <input type="number" step="0.1" value="24.0" class="flex-1 px-2 py-2 rounded border-2 border-teal-300 focus:border-teal-500 text-sm" placeholder="24.0">
                <span class="text-xs text-gray-600">LUFS</span>
            </div>
        </div>
        <div class="col-span-1">
            <div class="flex gap-1 items-center">
                <input type="number" step="0.1" value="-26.0" class="flex-1 px-2 py-2 rounded border-2 border-teal-300 focus:border-teal-500 text-sm" placeholder="-26.0">
                <span class="text-xs text-gray-600">LUFS</span>
            </div>
        </div>
        <div class="col-span-1 text-center">
            <button class="delete-reel-row text-red-600 hover:text-red-800 text-sm" title="削除">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    reelTableBody.appendChild(newRow);
    setupReelDeleteButtons();
    
    // 新しい行までスクロール
    newRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// リール番号の振り直し
function renumberReels() {
    const reelRows = document.querySelectorAll('.reel-row');
    reelRows.forEach((row, index) => {
        const reelNo = index + 1;
        row.dataset.reelNo = reelNo;
        row.querySelector('.col-span-1').textContent = reelNo;
    });
}



// ブロック情報管理の初期化
function initializeBlockManagement() {
    const calculateButton = document.getElementById('calculate-total');
    const timeCheckButton = document.getElementById('time-check');
    const superInputButton = document.getElementById('super-input');
    const addBlockButton = document.getElementById('add-block-row');
    
    // テーブルを初期化（既存の行を全て削除して新しい構造で作り直す）
    initializeExcelLikeBlockTable();
    
    if (calculateButton) {
        calculateButton.addEventListener('click', () => {
            calculateTotalDuration();
        });
    }
    
    if (timeCheckButton) {
        timeCheckButton.addEventListener('click', () => {
            performTimeCheck();
        });
    }
    
    if (superInputButton) {
        superInputButton.addEventListener('click', () => {
            openSuperModal();
        });
    }
    
    if (addBlockButton) {
        addBlockButton.addEventListener('click', () => {
            addExcelLikeBlockRow();
        });
    }
    
    // イベントリスナーは各行の生成時に個別に設定されるため、ここでは不要
    // （addExcelLikeBlockRow関数内で設定済み）
    
    // 初期計算
    calculateTotalDuration();
    
    // 汎用スーパーモーダルの初期化
    initializeSuperModal();
}

// Excelライクなブロックテーブルの初期化
function initializeExcelLikeBlockTable() {
    const blockTableBody = document.getElementById('block-table-body');
    if (!blockTableBody) return;
    
    // 既存の行を全てクリア
    blockTableBody.innerHTML = '';
    
    // 初期データ（上位システムから降りてくることを想定した番組構成）
    const initialBlocks = [
        { type: 'CB', media: '', recordType: '収録' },
        { type: 'クレジット', media: '', recordType: '収録' },
        { type: '本編', media: '', recordType: '収録' },
        { type: 'CM', media: '', recordType: '収録' },
        { type: '本編', media: '', recordType: '収録' },
        { type: 'CM', media: '', recordType: '収録' },
        { type: '本編', media: '', recordType: '収録' },
        { type: 'CM', media: '', recordType: '収録' },
        { type: '提供', media: '', recordType: '収録' },
        { type: 'クレジット', media: '', recordType: '収録' }
    ];
    
    initialBlocks.forEach((block, index) => {
        addExcelLikeBlockRow(block.type, block.media, block.recordType, index === 0);
    });
}

// ブロック種別ごとの色を取得
function getBlockTypeColor(blockType) {
    const colors = {
        'CB': 'bg-purple-50',
        'クレジット': 'bg-blue-50',
        '本編': 'bg-green-50',
        'CM': 'bg-yellow-50',
        '提供': 'bg-pink-50',
        'その他': 'bg-gray-50'
    };
    return colors[blockType] || 'bg-white';
}

// Excelライクなブロック行を追加
function addExcelLikeBlockRow(blockType = '', mediaNumber = '', recordType = '収録', isFirst = false) {
    const blockTableBody = document.getElementById('block-table-body');
    if (!blockTableBody) return;
    
    const rowCount = blockTableBody.querySelectorAll('tr').length;
    const rowNumber = rowCount + 1;
    
    // 前の行の開始時刻と尺長から計算
    let startTime = '00:00:00';
    if (rowCount > 0) {
        const prevRow = blockTableBody.querySelector(`tr:nth-child(${rowCount})`);
        if (prevRow) {
            const prevStartInput = prevRow.querySelector('.start-time-input');
            const prevDurationInput = prevRow.querySelector('.duration-input');
            if (prevStartInput && prevDurationInput && prevDurationInput.value) {
                const prevStartSeconds = timeToSeconds(prevStartInput.value);
                const prevDuration = timeToSeconds(prevDurationInput.value);
                startTime = secondsToTimeHMS(prevStartSeconds + prevDuration);
            }
        }
    }
    
    const tr = document.createElement('tr');
    const rowColor = getBlockTypeColor(blockType);
    tr.className = `border-b transition ${rowColor}`;
    tr.setAttribute('data-block-type', blockType);
    
    tr.innerHTML = `
        <td class="px-4 py-3 text-center font-semibold text-gray-600 border-r border-gray-200">${rowNumber}</td>
        <td class="px-4 py-3 border-r border-gray-200">
            <select class="block-type-select w-full px-3 py-2 rounded border-2 border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">選択してください</option>
                <option value="CB" ${blockType === 'CB' ? 'selected' : ''}>CB</option>
                <option value="クレジット" ${blockType === 'クレジット' ? 'selected' : ''}>クレジット</option>
                <option value="本編" ${blockType === '本編' ? 'selected' : ''}>本編</option>
                <option value="CM" ${blockType === 'CM' ? 'selected' : ''}>CM</option>
                <option value="提供" ${blockType === '提供' ? 'selected' : ''}>提供</option>
                <option value="その他" ${blockType === 'その他' ? 'selected' : ''}>その他</option>
            </select>
        </td>
        <td class="px-4 py-3 text-center border-r border-gray-200">
            <input type="time" step="1" value="${startTime}" class="start-time-input w-full px-3 py-2 rounded border-2 border-gray-300 text-sm text-center font-mono focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
        </td>
        <td class="px-4 py-3 text-center border-r border-gray-200">
            <input type="time" step="1" class="duration-input w-full px-3 py-2 rounded border-2 border-blue-300 text-sm text-center font-mono font-semibold focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
        </td>
        <td class="px-4 py-3 text-center border-r border-gray-200">
            <select class="w-full px-3 py-2 rounded border-2 border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="収録" ${recordType === '収録' ? 'selected' : ''}>収録</option>
                <option value="生" ${recordType === '生' ? 'selected' : ''}>生</option>
            </select>
        </td>
        <td class="px-4 py-3 text-center">
            <button class="delete-block-row text-red-600 hover:text-red-800 text-lg" title="削除">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    
    blockTableBody.appendChild(tr);
    
    // ブロック種別変更時に行の色を変更
    const blockTypeSelect = tr.querySelector('.block-type-select');
    blockTypeSelect.addEventListener('change', (e) => {
        const newType = e.target.value;
        tr.setAttribute('data-block-type', newType);
        
        // 既存の色クラスを削除
        tr.classList.remove('bg-purple-50', 'bg-blue-50', 'bg-green-50', 'bg-yellow-50', 'bg-pink-50', 'bg-gray-50', 'bg-white');
        
        // 新しい色クラスを追加
        const newColor = getBlockTypeColor(newType);
        tr.classList.add(newColor);
    });
    
    // 開始時刻または尺長が変更されたら次の行を自動計算
    const startTimeInput = tr.querySelector('.start-time-input');
    const durationInput = tr.querySelector('.duration-input');
    
    startTimeInput.addEventListener('change', () => {
        autoCalculateNextStartTime(tr);
        calculateTotalDuration();
    });
    
    durationInput.addEventListener('change', () => {
        autoCalculateNextStartTime(tr);
        calculateTotalDuration();
    });
    
    // 削除ボタンのイベント
    tr.querySelector('.delete-block-row').addEventListener('click', () => {
        if (blockTableBody.querySelectorAll('tr').length > 1) {
            tr.remove();
            renumberBlockRows();
            calculateTotalDuration();
        } else {
            showNotification('削除不可', 'ブロックは最低1つ必要です', 'warning');
        }
    });
    
    // 新しい行までスクロール
    if (!isFirst) {
        tr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// ブロック行の番号を振り直し
function renumberBlockRows() {
    const blockTableBody = document.getElementById('block-table-body');
    if (!blockTableBody) return;
    
    const rows = blockTableBody.querySelectorAll('tr');
    rows.forEach((row, index) => {
        row.querySelector('td:first-child').textContent = index + 1;
    });
}

// 時刻を秒数に変換 (HH:MM:SS or MM:SS → seconds)
function timeToSeconds(timeStr) {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    if (parts.length === 3) {
        // HH:MM:SS
        const hours = parseInt(parts[0]) || 0;
        const minutes = parseInt(parts[1]) || 0;
        const seconds = parseInt(parts[2]) || 0;
        return hours * 3600 + minutes * 60 + seconds;
    } else if (parts.length === 2) {
        // MM:SS
        const minutes = parseInt(parts[0]) || 0;
        const seconds = parseInt(parts[1]) || 0;
        return minutes * 60 + seconds;
    }
    return 0;
}

// 秒数を時刻に変換 (seconds → HH:MM:SS)
function secondsToTimeHMS(seconds) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// 秒数を時刻に変換 (seconds → MM:SS)
function secondsToTimeMS(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// 次の行の開始時刻を自動計算（引数は行要素）
function autoCalculateNextStartTime(currentRow) {
    const nextRow = currentRow.nextElementSibling;
    
    if (!nextRow) return;
    
    const startTimeInput = currentRow.querySelector('.start-time-input');
    const durationInput = currentRow.querySelector('.duration-input');
    const nextStartTimeInput = nextRow.querySelector('.start-time-input');
    
    if (startTimeInput && durationInput && nextStartTimeInput && startTimeInput.value && durationInput.value) {
        const startSeconds = timeToSeconds(startTimeInput.value);
        const durationSeconds = timeToSeconds(durationInput.value);
        const nextStartTime = secondsToTimeHMS(startSeconds + durationSeconds);
        nextStartTimeInput.value = nextStartTime;
        
        // 次の行も再計算（連鎖的に）
        autoCalculateNextStartTime(nextRow);
    }
}

// 合計時間の計算
function calculateTotalDuration() {
    const blockTableBody = document.getElementById('block-table-body');
    const totalDisplay = document.getElementById('total-duration-display');
    
    if (!blockTableBody || !totalDisplay) return;
    
    let totalSeconds = 0;
    const durationInputs = blockTableBody.querySelectorAll('.duration-input');
    
    durationInputs.forEach(input => {
        if (input.value) {
            totalSeconds += timeToSeconds(input.value);
        }
    });
    
    // 秒を時:分:秒に変換
    const formattedTime = secondsToTimeHMS(totalSeconds);
    totalDisplay.textContent = formattedTime;
    
    return totalSeconds;
}

// 時刻計算チェック
function performTimeCheck() {
    const blockTableBody = document.getElementById('block-table-body');
    const checkResultDiv = document.getElementById('check-result');
    
    if (!blockTableBody || !checkResultDiv) return;
    
    const blockRows = blockTableBody.querySelectorAll('.grid');
    let currentTime = 0; // 累積時間（秒）
    let errors = [];
    let warnings = [];
    
    blockRows.forEach((row, index) => {
        const inputs = row.querySelectorAll('input');
        const blockType = row.querySelector('.inline-flex')?.textContent.trim() || '';
        const startTimeInput = inputs[1]; // 開始時刻
        const durationInput = inputs[2]; // 尺
        
        if (startTimeInput && durationInput) {
            const duration = parseInt(durationInput.value) || 0;
            
            // 開始時刻が入力されている場合、累積時間と比較
            if (startTimeInput.value) {
                const [hours, minutes] = startTimeInput.value.split(':').map(Number);
                const inputSeconds = hours * 3600 + minutes * 60;
                
                if (inputSeconds !== currentTime) {
                    warnings.push(`${blockType}: 開始時刻が計算値と一致しません（入力: ${startTimeInput.value}, 計算: ${formatSeconds(currentTime)}）`);
                }
            }
            
            // 尺が未入力の場合
            if (!durationInput.value) {
                errors.push(`${blockType}: 尺が入力されていません`);
            }
            
            currentTime += duration;
        }
    });
    
    // 結果表示
    checkResultDiv.classList.remove('hidden');
    
    if (errors.length === 0 && warnings.length === 0) {
        checkResultDiv.innerHTML = `
            <div class="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                <div class="flex items-center">
                    <i class="fas fa-check-circle text-green-500 text-2xl mr-3"></i>
                    <div>
                        <h4 class="font-bold text-green-800">チェックOK</h4>
                        <p class="text-green-700">時刻計算に問題はありません</p>
                    </div>
                </div>
            </div>
        `;
    } else {
        let html = '<div class="space-y-3">';
        
        if (errors.length > 0) {
            html += `
                <div class="bg-red-50 border-l-4 border-red-400 p-4 rounded">
                    <h4 class="font-bold text-red-800 mb-2"><i class="fas fa-times-circle mr-2"></i>エラー</h4>
                    <ul class="list-disc list-inside text-red-700 space-y-1">
                        ${errors.map(err => `<li>${err}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
        
        if (warnings.length > 0) {
            html += `
                <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                    <h4 class="font-bold text-yellow-800 mb-2"><i class="fas fa-exclamation-triangle mr-2"></i>警告</h4>
                    <ul class="list-disc list-inside text-yellow-700 space-y-1">
                        ${warnings.map(warn => `<li>${warn}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
        
        html += '</div>';
        checkResultDiv.innerHTML = html;
    }
    
    // チェック結果までスクロール
    checkResultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 秒数を時:分形式にフォーマット
function formatSeconds(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// 汎用スーパーモーダルの初期化
function initializeSuperModal() {
    const superModal = document.getElementById('super-modal');
    const closeSuperModal = document.getElementById('close-super-modal');
    const cancelSuper = document.getElementById('cancel-super');
    const saveSuper = document.getElementById('save-super');
    const addSuperEntry = document.getElementById('add-super-entry');
    
    if (closeSuperModal) {
        closeSuperModal.addEventListener('click', () => {
            superModal.classList.add('hidden');
        });
    }
    
    if (cancelSuper) {
        cancelSuper.addEventListener('click', () => {
            superModal.classList.add('hidden');
        });
    }
    
    if (saveSuper) {
        saveSuper.addEventListener('click', () => {
            saveSuperEntries();
            superModal.classList.add('hidden');
            showNotification('保存完了', '汎用スーパー情報を保存しました', 'success');
        });
    }
    
    if (addSuperEntry) {
        addSuperEntry.addEventListener('click', () => {
            addSuperEntryRow();
        });
    }
}

// 汎用スーパーモーダルを開く
function openSuperModal() {
    const superModal = document.getElementById('super-modal');
    const superEntries = document.getElementById('super-entries');
    
    // 既存のエントリーをクリア
    superEntries.innerHTML = '';
    
    // ブロック情報から各ブロックのスーパー入力行を作成
    const blockTableBody = document.getElementById('block-table-body');
    const blockRows = blockTableBody.querySelectorAll('.grid');
    
    blockRows.forEach((row, index) => {
        const blockType = row.querySelector('.inline-flex')?.textContent.trim() || '';
        addSuperEntryRow(blockType);
    });
    
    superModal.classList.remove('hidden');
}

// スーパーエントリー行を追加
function addSuperEntryRow(blockName = '') {
    const superEntries = document.getElementById('super-entries');
    
    const tr = document.createElement('tr');
    tr.className = 'border-b hover:bg-purple-50';
    tr.innerHTML = `
        <td class="px-4 py-3">
            <input type="text" value="${blockName}" class="w-full px-3 py-2 rounded border-2 border-gray-300 text-sm bg-gray-50" readonly>
        </td>
        <td class="px-4 py-3">
            <input type="text" class="w-full px-3 py-2 rounded border-2 border-purple-300 focus:border-purple-500 text-sm font-mono" placeholder="00:00:00:00">
        </td>
        <td class="px-4 py-3">
            <input type="text" class="w-full px-3 py-2 rounded border-2 border-purple-300 focus:border-purple-500 text-sm" placeholder="スーパー内容を入力">
        </td>
        <td class="px-4 py-3 text-center">
            <button class="remove-super-entry text-red-600 hover:text-red-800" title="削除">
                <i class="fas fa-times"></i>
            </button>
        </td>
    `;
    
    superEntries.appendChild(tr);
    
    // 削除ボタン
    tr.querySelector('.remove-super-entry').addEventListener('click', () => {
        tr.remove();
    });
}

// スーパーエントリーを保存
function saveSuperEntries() {
    const superEntries = document.getElementById('super-entries');
    const rows = superEntries.querySelectorAll('tr');
    
    const data = [];
    rows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        data.push({
            block: inputs[0].value,
            timecode: inputs[1].value,
            content: inputs[2].value
        });
    });
    
    // グローバルステートに保存
    appState.superEntries = data;
    console.log('保存されたスーパー情報:', data);
}

// フォーム送信処理の初期化
function initializeFormSubmission() {
    const submitButton = document.getElementById('submit-button');
    const confirmModal = document.getElementById('confirm-modal');
    const cancelSubmit = document.getElementById('cancel-submit');
    const confirmSubmit = document.getElementById('confirm-submit');
    const successModal = document.getElementById('success-modal');
    const closeSuccess = document.getElementById('close-success');
    
    // プレビュータブに切り替わった時にプレビューを更新
    document.querySelectorAll('.tab-button').forEach((button, index) => {
        if (index === 5) { // プレビュータブ
            button.addEventListener('click', () => {
                updatePreview();
            });
        }
    });
    
    // 送信ボタンクリック
    submitButton.addEventListener('click', () => {
        confirmModal.classList.remove('hidden');
    });
    
    // キャンセルボタン
    cancelSubmit.addEventListener('click', () => {
        confirmModal.classList.add('hidden');
    });
    
    // 送信確定ボタン
    confirmSubmit.addEventListener('click', () => {
        confirmModal.classList.add('hidden');
        
        // フォームデータを収集
        collectFormData();
        
        // 送信処理をシミュレート
        setTimeout(() => {
            successModal.classList.remove('hidden');
        }, 500);
    });
    
    // 成功モーダルを閉じる
    closeSuccess.addEventListener('click', () => {
        successModal.classList.add('hidden');
        
        // フォームをリセット
        if (confirm('新しいキューシートを作成しますか？')) {
            location.reload();
        }
    });
}

// プレビュー更新
function updatePreview() {
    const previewContent = document.getElementById('preview-content');
    
    const data = {
        basic: {
            broadcastDatetime: document.getElementById('broadcast-datetime').value,
            multiBlock: document.getElementById('multi-block').value,
            subCode: document.getElementById('sub-code').value,
            programName: document.getElementById('program-name').value,
            subTitle: document.getElementById('sub-title').value,
            episodeNumber: document.getElementById('episode-number').value,
            materialCode: document.getElementById('material-code').value,
            formatNumber: document.getElementById('format-number').value,
            notes: document.getElementById('basic-notes').value
        },
        staff: {
            producerName: document.getElementById('producer-name').value,
            producerPhone: document.getElementById('producer-phone').value,
            directorName: document.getElementById('director-name').value,
            directorPhone: document.getElementById('director-phone').value,
            adName: document.getElementById('ad-name').value,
            adPhone: document.getElementById('ad-phone').value,
            editorName: document.getElementById('editor-name').value,
            editorPhone: document.getElementById('editor-phone').value,
            productionCompany: document.getElementById('production-company').value
        },
        other: {
            cuesheetDelivery: document.getElementById('cuesheet-delivery').value,
            materialDelivery: document.getElementById('material-delivery').value,
            aspectRatio: document.getElementById('aspect-ratio').value,
            frameRate: document.getElementById('frame-rate').value,
            audioChannel: document.getElementById('audio-channel').value,
            videoFormat: document.getElementById('video-format').value,
            subtitleBroadcast: document.getElementById('subtitle-broadcast').value,
            dataBroadcast: document.getElementById('data-broadcast').value,
            descriptionBroadcast: document.getElementById('description-broadcast').value,
            notes: document.getElementById('other-notes').value
        }
    };
    
    previewContent.innerHTML = `
        <!-- 基本情報 -->
        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <i class="fas fa-info-circle text-blue-600 mr-3"></i>基本情報
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">放送日時:</span>
                    <span class="text-gray-600">${data.basic.broadcastDatetime || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">マルチブロック:</span>
                    <span class="text-gray-600">${data.basic.multiBlock || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">サブコード:</span>
                    <span class="text-gray-600">${data.basic.subCode || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">番組タイトル:</span>
                    <span class="text-gray-600">${data.basic.programName || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200 md:col-span-2">
                    <span class="font-semibold text-gray-700">サブタイトル:</span>
                    <span class="text-gray-600">${data.basic.subTitle || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">放送回・話数:</span>
                    <span class="text-gray-600">${data.basic.episodeNumber || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">番組素材コード:</span>
                    <span class="text-gray-600">${data.basic.materialCode || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">フォーマット番号:</span>
                    <span class="text-gray-600">${data.basic.formatNumber || '未入力'}</span>
                </div>
            </div>
            ${data.basic.notes ? `<div class="mt-4 p-3 bg-gray-50 rounded"><strong>備考:</strong> ${data.basic.notes}</div>` : ''}
        </div>
        
        <!-- 担当者情報 -->
        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <i class="fas fa-users text-green-600 mr-3"></i>担当者情報
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">プロデューサー:</span>
                    <span class="text-gray-600">${data.staff.producerName || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">電話番号:</span>
                    <span class="text-gray-600">${data.staff.producerPhone || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">ディレクター:</span>
                    <span class="text-gray-600">${data.staff.directorName || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">電話番号:</span>
                    <span class="text-gray-600">${data.staff.directorPhone || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">編集担当者:</span>
                    <span class="text-gray-600">${data.staff.editorName || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">制作会社:</span>
                    <span class="text-gray-600">${data.staff.productionCompany || '未入力'}</span>
                </div>
            </div>
        </div>
        
        <!-- その他情報 -->
        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <i class="fas fa-list-ul text-purple-600 mr-3"></i>その他情報
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">キューシート納品:</span>
                    <span class="text-gray-600">${data.other.cuesheetDelivery ? new Date(data.other.cuesheetDelivery).toLocaleString('ja-JP') : '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">素材納品:</span>
                    <span class="text-gray-600">${data.other.materialDelivery ? new Date(data.other.materialDelivery).toLocaleString('ja-JP') : '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">アスペクト比:</span>
                    <span class="text-gray-600">${data.other.aspectRatio || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">フレームレート:</span>
                    <span class="text-gray-600">${data.other.frameRate ? data.other.frameRate + ' fps' : '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">音声チャンネル:</span>
                    <span class="text-gray-600">${data.other.audioChannel || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">ビデオフォーマット:</span>
                    <span class="text-gray-600">${data.other.videoFormat || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">字幕放送:</span>
                    <span class="text-gray-600">${data.other.subtitleBroadcast || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">データ放送連動:</span>
                    <span class="text-gray-600">${data.other.dataBroadcast || '未入力'}</span>
                </div>
                <div class="flex justify-between py-2 border-b border-gray-200">
                    <span class="font-semibold text-gray-700">解説放送:</span>
                    <span class="text-gray-600">${data.other.descriptionBroadcast || '未入力'}</span>
                </div>
            </div>
            ${data.other.notes ? `<div class="mt-4 p-3 bg-gray-50 rounded"><strong>特記事項:</strong> ${data.other.notes}</div>` : ''}
        </div>
        
        <!-- リール情報 -->
        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <i class="fas fa-film text-orange-600 mr-3"></i>リール情報
            </h3>
            ${getReelSummary()}
        </div>
        
        <!-- ブロック情報 -->
        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-pink-500">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <i class="fas fa-th-large text-pink-600 mr-3"></i>ブロック情報
            </h3>
            ${getBlockSummary()}
        </div>
    `;
}

// リール情報のサマリーを取得
function getReelSummary() {
    const reelData = collectReelData();
    
    if (reelData.length === 0) {
        return '<p class="text-gray-500">リール情報は登録されていません</p>';
    }
    
    let html = `<p class="text-gray-600 mb-4">登録数: <span class="font-bold text-teal-600">${reelData.length}</span> 件</p>`;
    html += '<div class="overflow-x-auto"><table class="w-full text-sm"><thead class="bg-gray-100"><tr>';
    html += '<th class="px-3 py-2 text-left">No</th><th class="px-3 py-2 text-left">メディア番号(元)</th>';
    html += '<th class="px-3 py-2 text-left">メディア番号(枝)</th><th class="px-3 py-2 text-left">素材ID</th>';
    html += '<th class="px-3 py-2 text-left">SOM</th></tr></thead><tbody>';
    
    reelData.forEach(reel => {
        html += `<tr class="border-b"><td class="px-3 py-2">${reel.no}</td>`;
        html += `<td class="px-3 py-2">${reel.mediaNumberOriginal}</td>`;
        html += `<td class="px-3 py-2">${reel.mediaNumberBranch}</td>`;
        html += `<td class="px-3 py-2">${reel.materialId}</td>`;
        html += `<td class="px-3 py-2 font-mono">${reel.som}</td></tr>`;
    });
    
    html += '</tbody></table></div>';
    
    return html;
}

// ブロック情報のサマリーを取得
function getBlockSummary() {
    const blockData = collectBlockData();
    
    if (blockData.length === 0) {
        return '<p class="text-gray-500">ブロック情報は登録されていません</p>';
    }
    
    let html = `<p class="text-gray-600 mb-4">登録数: <span class="font-bold text-purple-600">${blockData.length}</span> 件</p>`;
    html += '<div class="overflow-x-auto"><table class="w-full text-sm"><thead class="bg-gray-100"><tr>';
    html += '<th class="px-3 py-2 text-left">順序</th><th class="px-3 py-2 text-left">種別</th>';
    html += '<th class="px-3 py-2 text-left">メディア番号</th><th class="px-3 py-2 text-left">開始時刻</th>';
    html += '<th class="px-3 py-2 text-left">尺(秒)</th><th class="px-3 py-2 text-left">収録/生</th></tr></thead><tbody>';
    
    blockData.forEach(block => {
        html += `<tr class="border-b"><td class="px-3 py-2">${block.order}</td>`;
        html += `<td class="px-3 py-2">${block.blockType}</td>`;
        html += `<td class="px-3 py-2">${block.mediaNumber}</td>`;
        html += `<td class="px-3 py-2">${block.startTime}</td>`;
        html += `<td class="px-3 py-2 font-semibold">${block.duration || '未入力'}</td>`;
        html += `<td class="px-3 py-2">${block.recordType}</td></tr>`;
    });
    
    html += '</tbody></table></div>';
    
    return html;
}

// フォームデータの収集
function collectFormData() {
    appState.formData = {
        basic: {
            broadcastDatetime: document.getElementById('broadcast-datetime').value,
            multiBlock: document.getElementById('multi-block').value,
            subCode: document.getElementById('sub-code').value,
            programName: document.getElementById('program-name').value,
            subTitle: document.getElementById('sub-title').value,
            episodeNumber: document.getElementById('episode-number').value,
            materialCode: document.getElementById('material-code').value,
            formatNumber: document.getElementById('format-number').value,
            notes: document.getElementById('basic-notes').value
        },
        staff: {
            producerName: document.getElementById('producer-name').value,
            producerPhone: document.getElementById('producer-phone').value,
            directorName: document.getElementById('director-name').value,
            directorPhone: document.getElementById('director-phone').value,
            adName: document.getElementById('ad-name').value,
            adPhone: document.getElementById('ad-phone').value,
            editorName: document.getElementById('editor-name').value,
            editorPhone: document.getElementById('editor-phone').value,
            productionCompany: document.getElementById('production-company').value
        },
        other: {
            cuesheetDelivery: document.getElementById('cuesheet-delivery').value,
            materialDelivery: document.getElementById('material-delivery').value,
            aspectRatio: document.getElementById('aspect-ratio').value,
            frameRate: document.getElementById('frame-rate').value,
            audioChannel: document.getElementById('audio-channel').value,
            videoFormat: document.getElementById('video-format').value,
            subtitleBroadcast: document.getElementById('subtitle-broadcast').value,
            dataBroadcast: document.getElementById('data-broadcast').value,
            descriptionBroadcast: document.getElementById('description-broadcast').value,
            notes: document.getElementById('other-notes').value
        },
        reels: collectReelData(),
        blocks: collectBlockData()
    };
    
    console.log('収集されたデータ:', appState.formData);
}

// リールデータの収集
function collectReelData() {
    const reels = [];
    const reelTableBody = document.getElementById('reel-table-body');
    
    if (!reelTableBody) return reels;
    
    const reelRows = reelTableBody.querySelectorAll('.reel-row');
    
    reelRows.forEach((row, index) => {
        const inputs = row.querySelectorAll('input, select');
        
        reels.push({
            no: index + 1,
            mediaNumberOriginal: `${inputs[0]?.value || ''}-${inputs[1]?.value || ''}`,
            mediaNumberBranch: `${inputs[2]?.value || ''}-${inputs[3]?.value || ''}`,
            materialId: inputs[4]?.value || '',
            som: inputs[5]?.value || '',
            loudnessL: inputs[6]?.value || '',
            loudnessJ: inputs[7]?.value || ''
        });
    });
    
    return reels;
}

// ブロックデータの収集
function collectBlockData() {
    const blocks = [];
    const blockTableBody = document.getElementById('block-table-body');
    
    if (!blockTableBody) return blocks;
    
    const blockRows = blockTableBody.querySelectorAll('tr');
    
    blockRows.forEach((row, index) => {
        const selects = row.querySelectorAll('select');
        const inputs = row.querySelectorAll('input');
        
        blocks.push({
            order: index + 1,
            blockType: selects[0]?.value || '',
            startTime: inputs[0]?.value || '',
            duration: inputs[1]?.value || '',
            recordType: selects[1]?.value || ''
        });
    });
    
    return blocks;
}

// 通知表示
function showNotification(title, message, type = 'info') {
    const colors = {
        info: 'bg-blue-500',
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500'
    };
    
    const notification = document.createElement('div');
    notification.className = `fixed bottom-4 right-4 ${colors[type]} text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-md`;
    notification.innerHTML = `
        <div class="flex items-start">
            <div class="flex-1">
                <h4 class="font-bold mb-1">${title}</h4>
                <p class="text-sm whitespace-pre-line">${message}</p>
            </div>
            <button class="ml-4 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    notification.querySelector('button').addEventListener('click', () => {
        notification.remove();
    });
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}
