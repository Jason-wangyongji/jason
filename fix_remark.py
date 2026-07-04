#!/usr/bin/env python3
import re

with open('/workspace/.uploads/d5a2e4fa-9881-43c6-bc9e-5a1691a6a0d2_支付.txt', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. 在 popup-overlay 的 uni-view 后面添加备注弹窗的 DOM 结构
# 找到 popup-overlay 所在的位置
popup_pattern = r'(<uni-view data-v-cb89c5d0="" data-v-efe503c7="" id="popup-overlay"></uni-view>)'

# 备注弹窗 HTML 结构 - 使用已有的 remark-dialog 样式
remark_popup_html = r'''
<!-- 备注弹窗 -->
<uni-view class="t-overlay remark-overlay" data-v-808774c8="" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.6); z-index: 11500;" id="remarkOverlay">
    <uni-view class="t-popup t-popup--bottom remark-dialog" data-v-808774c8="" id="remarkDialog">
        <uni-view class="t-popup__content" data-v-808774c8="">
            <uni-view class="dialog-header" data-v-808774c8="">
                <uni-view class="dialog-title" data-v-808774c8="">备注</uni-view>
                <uni-view class="dialog-close" data-v-808774c8="" id="remarkCloseBtn">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6l12 12" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </uni-view>
            </uni-view>
            <uni-view class="dialog-body" data-v-808774c8="">
                <uni-view class="remark-input" data-v-808774c8="">
                    <textarea id="remarkTextarea" placeholder="请输入备注信息" style="width: 100%; min-height: 6.25rem; background-color: transparent; border: none; outline: none; resize: none; font-size: 0.875rem; color: #333; font-family: inherit;"></textarea>
                </uni-view>
            </uni-view>
            <uni-view class="dialog-footer" data-v-808774c8="">
                <uni-view class="dialog-btn cancel" data-v-808774c8="" id="remarkCancelBtn">取消</uni-view>
                <uni-view class="dialog-btn confirm" data-v-808774c8="" id="remarkConfirmBtn">确认</uni-view>
            </uni-view>
        </uni-view>
    </uni-view>
</uni-view>
\1'''

content = re.sub(popup_pattern, remark_popup_html, content)

# 2. 在 </body> 之前添加 JavaScript 代码
js_code = '''
<script>
(function() {
    var STORAGE_KEY = 'pay_remark_text';
    var remarkText = '';

    function initRemarkFeature() {
        var overlay = document.getElementById('remarkOverlay');
        var dialog = document.getElementById('remarkDialog');
        var textarea = document.getElementById('remarkTextarea');
        var confirmBtn = document.getElementById('remarkConfirmBtn');
        var cancelBtn = document.getElementById('remarkCancelBtn');
        var closeBtn = document.getElementById('remarkCloseBtn');
        var remarkLink = document.querySelector('.header-action');

        if (!overlay || !dialog || !textarea || !confirmBtn || !cancelBtn || !closeBtn || !remarkLink) {
            return;
        }

        var cached = localStorage.getItem(STORAGE_KEY);
        if (cached !== null) {
            remarkText = cached;
        }

        function openRemarkDialog() {
            var cached = localStorage.getItem(STORAGE_KEY);
            if (cached !== null) {
                remarkText = cached;
            }
            textarea.value = remarkText;
            overlay.style.display = 'block';
            setTimeout(function() {
                dialog.style.transform = 'translateY(0)';
            }, 10);
        }

        function closeRemarkDialog() {
            dialog.style.transform = 'translateY(100%)';
            setTimeout(function() {
                overlay.style.display = 'none';
            }, 300);
        }

        function saveRemark() {
            remarkText = textarea.value;
            localStorage.setItem(STORAGE_KEY, remarkText);
        }

        remarkLink.addEventListener('click', function(e) {
            e.stopPropagation();
            openRemarkDialog();
        });

        confirmBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            saveRemark();
            closeRemarkDialog();
        });

        cancelBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            closeRemarkDialog();
        });

        closeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            closeRemarkDialog();
        });

        overlay.addEventListener('click', function(e) {
            if (e.target === overlay || e.target.closest('.t-overlay') === overlay && !e.target.closest('.remark-dialog')) {
                closeRemarkDialog();
            }
        });

        dialog.addEventListener('click', function(e) {
            e.stopPropagation();
        });

        window.clearRemarkStorage = function() {
            localStorage.removeItem(STORAGE_KEY);
            remarkText = '';
        };

        window.getRemarkText = function() {
            return localStorage.getItem(STORAGE_KEY) || '';
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initRemarkFeature);
    } else {
        initRemarkFeature();
    }
})();
</script>
'''

content = content.replace('</body>', js_code + '</body>')

with open('/workspace/支付_修复后.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('修复完成，输出文件: /workspace/支付_修复后.html')
