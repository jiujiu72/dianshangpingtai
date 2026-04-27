<template>
  <el-dialog
    v-model="dialogVisible"
    title=""
    width="100%"
    custom-class="spec-dialog"
    :show-close="true"
    :close-on-click-modal="true"
    :close-on-press-escape="true"
    append-to-body
  >
    <div class="spec-content">
      <div class="spec-header">
        <div class="product-image-wrapper">
          <el-image
            :src="productImage"
            fit="cover"
            class="product-image"
          />
        </div>
        <div class="product-info">
          <div class="price-row">
            <span class="price-symbol">¥</span>
            <span class="price-value">{{ displayPrice.toFixed(2) }}</span>
            <span class="price-original" v-if="product.originalPrice">
              ¥{{ product.originalPrice.toFixed(2) }}
            </span>
          </div>
          <div class="spec-selected" v-if="selectedSpecsText">
            <span class="spec-label">已选：</span>
            <span class="spec-value">{{ selectedSpecsText }}</span>
          </div>
          <div class="stock-info" v-if="currentStock !== null">
            <el-icon><Warning /></el-icon>
            <span>库存 {{ currentStock }} 件</span>
          </div>
        </div>
      </div>

      <div class="spec-body">
        <div class="spec-group" v-if="product.specs?.color && product.specs.color.length > 0">
          <div class="spec-group-title">
            <span>颜色</span>
            <span class="spec-selected-value" v-if="internalSpecs.color">
              已选：{{ internalSpecs.color }}
            </span>
          </div>
          <div class="spec-options">
            <div 
              class="spec-option"
              :class="{ 
                'is-active': internalSpecs.color === color,
                'is-disabled': isColorDisabled(color)
              }"
              v-for="color in product.specs.color"
              :key="color"
              @click="selectSpec('color', color)"
            >
              {{ color }}
            </div>
          </div>
        </div>

        <div class="spec-group" v-if="product.specs?.size && product.specs.size.length > 0">
          <div class="spec-group-title">
            <span>尺寸</span>
            <span class="spec-selected-value" v-if="internalSpecs.size">
              已选：{{ internalSpecs.size }}
            </span>
          </div>
          <div class="spec-options">
            <div 
              class="spec-option"
              :class="{ 
                'is-active': internalSpecs.size === size,
                'is-disabled': isSizeDisabled(size)
              }"
              v-for="size in product.specs.size"
              :key="size"
              @click="selectSpec('size', size)"
            >
              {{ size }}
            </div>
          </div>
        </div>

        <div class="spec-group" v-if="product.specs?.version && product.specs.version.length > 0">
          <div class="spec-group-title">
            <span>版本</span>
            <span class="spec-selected-value" v-if="internalSpecs.version">
              已选：{{ internalSpecs.version }}
            </span>
          </div>
          <div class="spec-options">
            <div 
              class="spec-option"
              :class="{ 
                'is-active': internalSpecs.version === version,
                'is-disabled': isVersionDisabled(version)
              }"
              v-for="version in product.specs.version"
              :key="version"
              @click="selectSpec('version', version)"
            >
              {{ version }}
            </div>
          </div>
        </div>

        <div class="spec-group quantity-group">
          <div class="spec-group-title">
            <span>数量</span>
          </div>
          <div class="quantity-row">
            <el-input-number 
              v-model="quantity" 
              :min="1" 
              :max="maxQuantity"
              size="large"
            />
            <span class="stock-hint" v-if="maxQuantity > 0">
              最多可购买 {{ maxQuantity }} 件
            </span>
          </div>
        </div>
      </div>

      <div class="spec-footer">
        <el-button 
          size="large" 
          class="action-btn add-cart-btn"
          :disabled="!canConfirm"
          @click="handleAddToCart"
        >
          加入购物车
        </el-button>
        <el-button 
          type="primary" 
          size="large" 
          class="action-btn buy-btn"
          :disabled="!canConfirm"
          @click="handleBuyNow"
        >
          确定
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Warning } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  product: {
    type: Object,
    default: () => ({
      id: 1,
      name: '',
      price: 0,
      originalPrice: null,
      stock: 99,
      image: '',
      specs: {
        color: [],
        size: [],
        version: []
      }
    })
  },
  selectedSpecs: {
    type: Object,
    default: () => ({
      color: '',
      size: '',
      version: ''
    })
  }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'add-to-cart', 'buy-now'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const internalSpecs = reactive({
  color: '',
  size: '',
  version: ''
})

const quantity = ref(1)

const stockMatrix = ref({
  '钛金属黑': {
    '256GB': { '公开版': 50, '合约版': 30 },
    '512GB': { '公开版': 35, '合约版': 20 },
    '1TB': { '公开版': 15, '合约版': 10 }
  },
  '钛金属白': {
    '256GB': { '公开版': 40, '合约版': 25 },
    '512GB': { '公开版': 25, '合约版': 15 },
    '1TB': { '公开版': 10, '合约版': 5 }
  },
  '钛金属蓝': {
    '256GB': { '公开版': 0, '合约版': 0 },
    '512GB': { '公开版': 10, '合约版': 0 },
    '1TB': { '公开版': 5, '合约版': 0 }
  },
  '钛金属灰': {
    '256GB': { '公开版': 20, '合约版': 10 },
    '512GB': { '公开版': 0, '合约版': 0 },
    '1TB': { '公开版': 0, '合约版': 0 }
  }
})

const productImage = computed(() => {
  return props.product.image || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20product%20photo%20premium%20mobile%20phone%20white%20background%20professional%20ecommerce&image_size=square'
})

const selectedSpecsText = computed(() => {
  const specs = []
  if (internalSpecs.color) specs.push(internalSpecs.color)
  if (internalSpecs.size) specs.push(internalSpecs.size)
  if (internalSpecs.version) specs.push(internalSpecs.version)
  return specs.length > 0 ? specs.join(' / ') : ''
})

const displayPrice = computed(() => {
  let price = props.product.price || 0
  
  if (internalSpecs.size) {
    if (internalSpecs.size.includes('512GB')) {
      price += 1500
    } else if (internalSpecs.size.includes('1TB')) {
      price += 3000
    }
  }
  
  return price
})

const currentStock = computed(() => {
  if (!internalSpecs.color || !internalSpecs.size) return null
  
  const colorStock = stockMatrix.value[internalSpecs.color]
  if (!colorStock) return 0
  
  const sizeStock = colorStock[internalSpecs.size]
  if (!sizeStock) return 0
  
  if (internalSpecs.version) {
    return sizeStock[internalSpecs.version] || 0
  }
  
  return Object.values(sizeStock).reduce((a, b) => a + b, 0)
})

const maxQuantity = computed(() => {
  if (currentStock.value !== null) {
    return currentStock.value
  }
  return props.product.stock || 99
})

const canConfirm = computed(() => {
  return !!(internalSpecs.color && internalSpecs.size && quantity.value > 0)
})

const isColorDisabled = (color) => {
  if (!stockMatrix.value[color]) return true
  
  const colorStock = stockMatrix.value[color]
  return Object.values(colorStock).every(sizeStock => {
    return Object.values(sizeStock).every(stock => stock === 0)
  })
}

const isSizeDisabled = (size) => {
  if (!internalSpecs.color) return false
  if (!stockMatrix.value[internalSpecs.color]) return true
  
  const sizeStock = stockMatrix.value[internalSpecs.color][size]
  if (!sizeStock) return true
  
  return Object.values(sizeStock).every(stock => stock === 0)
}

const isVersionDisabled = (version) => {
  if (!internalSpecs.color || !internalSpecs.size) return false
  if (!stockMatrix.value[internalSpecs.color]) return true
  if (!stockMatrix.value[internalSpecs.color][internalSpecs.size]) return true
  
  return stockMatrix.value[internalSpecs.color][internalSpecs.size][version] === 0
}

const selectSpec = (type, value) => {
  if (type === 'color' && isColorDisabled(value)) return
  if (type === 'size' && isSizeDisabled(value)) return
  if (type === 'version' && isVersionDisabled(value)) return
  
  internalSpecs[type] = internalSpecs[type] === value ? '' : value
  
  if (type === 'color') {
    if (internalSpecs.size && isSizeDisabled(internalSpecs.size)) {
      internalSpecs.size = ''
    }
    if (internalSpecs.version && isVersionDisabled(internalSpecs.version)) {
      internalSpecs.version = ''
    }
  }
  
  if (type === 'size') {
    if (internalSpecs.version && isVersionDisabled(internalSpecs.version)) {
      internalSpecs.version = ''
    }
  }
  
  if (quantity.value > maxQuantity.value) {
    quantity.value = maxQuantity.value
  }
}

const handleAddToCart = () => {
  if (!canConfirm.value) {
    ElMessage.warning('请选择完整的商品规格')
    return
  }
  
  emit('add-to-cart', {
    specs: { ...internalSpecs },
    quantity: quantity.value
  })
  
  emit('confirm', { ...internalSpecs })
  dialogVisible.value = false
}

const handleBuyNow = () => {
  if (!canConfirm.value) {
    ElMessage.warning('请选择完整的商品规格')
    return
  }
  
  emit('buy-now', {
    specs: { ...internalSpecs },
    quantity: quantity.value
  })
  
  emit('confirm', { ...internalSpecs })
  dialogVisible.value = false
}

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      if (props.selectedSpecs) {
        internalSpecs.color = props.selectedSpecs.color || ''
        internalSpecs.size = props.selectedSpecs.size || ''
        internalSpecs.version = props.selectedSpecs.version || ''
      }
      quantity.value = 1
    }
  }
)
</script>

<style scoped>
:deep(.spec-dialog) {
  margin-top: auto !important;
  margin-bottom: 0 !important;
  height: auto !important;
  max-height: 80vh !important;
  border-radius: 16px 16px 0 0 !important;
  overflow: hidden;
}

:deep(.spec-dialog .el-dialog__body) {
  padding: 0;
  max-height: 70vh;
  overflow-y: auto;
}

:deep(.spec-dialog .el-dialog__header) {
  display: none;
}

.spec-content {
  display: flex;
  flex-direction: column;
  min-height: 400px;
}

.spec-header {
  display: flex;
  gap: 16px;
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-white);
}

.product-image-wrapper {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  background-color: var(--bg-color);
}

.product-image {
  width: 100%;
  height: 100%;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 12px;
}

.price-symbol {
  font-size: 14px;
  color: var(--danger-color);
  font-weight: 600;
}

.price-value {
  font-size: 24px;
  color: var(--danger-color);
  font-weight: 700;
}

.price-original {
  font-size: 13px;
  color: var(--text-secondary);
  text-decoration: line-through;
}

.spec-selected {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.spec-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.spec-value {
  font-size: 13px;
  color: var(--text-primary);
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--warning-color);
}

.spec-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: var(--bg-white);
}

.spec-group {
  margin-bottom: 24px;
}

.spec-group:last-child {
  margin-bottom: 0;
}

.spec-group-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.spec-group-title > span:first-child {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.spec-selected-value {
  font-size: 13px;
  color: var(--text-secondary);
}

.spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.spec-option {
  padding: 10px 20px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s;
  background-color: var(--bg-white);
}

.spec-option:hover:not(.is-disabled) {
  border-color: var(--primary-light);
  color: var(--primary-color);
}

.spec-option.is-active {
  border-color: var(--primary-color);
  background-color: rgba(64, 158, 255, 0.1);
  color: var(--primary-color);
  font-weight: 500;
}

.spec-option.is-disabled {
  background-color: var(--bg-color);
  color: var(--text-placeholder);
  cursor: not-allowed;
  text-decoration: line-through;
}

.quantity-group {
  padding-top: 16px;
  border-top: 1px dashed var(--border-color);
}

.quantity-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stock-hint {
  font-size: 13px;
  color: var(--text-secondary);
}

.spec-footer {
  display: flex;
  gap: 16px;
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  background-color: var(--bg-white);
  position: sticky;
  bottom: 0;
  z-index: 10;
}

.action-btn {
  flex: 1;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: var(--border-radius-md);
}

.add-cart-btn {
  background-color: #ffedd5;
  color: #ea580c;
  border: none;
}

.add-cart-btn:hover:not(:disabled) {
  background-color: #fed7aa;
  color: #ea580c;
}

.buy-btn {
  background: linear-gradient(135deg, #f56c6c 0%, #e64343 100%);
  border: none;
}

.buy-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #e64343 0%, #c92a2a 100%);
}

@media (max-width: 768px) {
  :deep(.spec-dialog) {
    max-height: 90vh !important;
  }

  .spec-header {
    padding: 16px;
  }

  .product-image-wrapper {
    width: 100px;
    height: 100px;
  }

  .spec-body {
    padding: 16px;
  }

  .spec-options {
    gap: 8px;
  }

  .spec-option {
    padding: 8px 16px;
    font-size: 13px;
  }

  .spec-footer {
    padding: 12px 16px;
    gap: 12px;
  }

  .action-btn {
    height: 44px;
    font-size: 15px;
  }
}
</style>