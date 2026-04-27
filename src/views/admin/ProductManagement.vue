<template>
  <div class="product-management">
    <div class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入商品名称"
            clearable
            prefix-icon="Search"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="searchForm.categoryId" placeholder="全部分类" clearable>
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="上下架状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="已上架" :value="1" />
            <el-option label="已下架" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增商品
      </el-button>
      <el-button type="danger" :disabled="selectedIds.length === 0" @click="handleBatchDelete">
        <el-icon><Delete /></el-icon>
        批量删除
      </el-button>
      <el-button type="success" :disabled="selectedIds.length === 0" @click="handleBatchOnSale">
        <el-icon><CircleCheck /></el-icon>
        批量上架
      </el-button>
      <el-button type="warning" :disabled="selectedIds.length === 0" @click="handleBatchOffSale">
        <el-icon><CircleClose /></el-icon>
        批量下架
      </el-button>
    </div>

    <div class="table-card">
      <el-table
        :data="productList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
        stripe
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="image" label="商品图片" width="100" align="center">
          <template #default="{ row }">
            <el-image
              :src="row.image"
              :preview-src-list="[row.image]"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px; cursor: pointer;"
            />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="商品名称" min-width="180">
          <template #default="{ row }">
            <div class="product-name-cell">
              <span class="product-name">{{ row.name }}</span>
              <el-tag v-if="row.isNew" type="success" size="small" effect="light">新品</el-tag>
              <el-tag v-if="row.isHot" type="danger" size="small" effect="light">热卖</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.categoryName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="120" align="center">
          <template #default="{ row }">
            <div class="price-cell">
              <span class="current-price">¥{{ row.price.toFixed(2) }}</span>
              <span v-if="row.originalPrice > row.price" class="original-price">¥{{ row.originalPrice.toFixed(2) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="center">
          <template #default="{ row }">
            <span :class="{ 'stock-low': row.stock < 10 }">{{ row.stock }}</span>
            <el-button 
              type="primary" 
              link 
              size="small" 
              @click="handleEditStock(row)"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="salesCount" label="销量" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              active-text="上架"
              inactive-text="下架"
              @change="(val) => handleToggleStatus(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="160" />
        <el-table-column label="操作" width="250" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEditPrice(row)">
              <el-icon><Money /></el-icon>
              改价
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="商品图片" prop="image">
          <div class="upload-area">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :on-change="handleUploadChange"
              :before-upload="beforeUpload"
              accept="image/*"
            >
              <img v-if="form.image" :src="form.image" class="product-image" />
              <div v-else class="upload-placeholder">
                <el-icon class="upload-icon"><Plus /></el-icon>
                <span class="upload-text">点击上传商品图片</span>
              </div>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="商品分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择商品分类" style="width: 100%">
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入商品描述"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="售价" prop="price">
              <el-input-number
                v-model="form.price"
                :min="0"
                :precision="2"
                placeholder="请输入售价"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原价" prop="originalPrice">
              <el-input-number
                v-model="form.originalPrice"
                :min="0"
                :precision="2"
                placeholder="请输入原价"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库存" prop="stock">
              <el-input-number
                v-model="form.stock"
                :min="0"
                placeholder="请输入库存"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上下架状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :value="1">上架</el-radio>
                <el-radio :value="0">下架</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="商品标签">
          <el-checkbox-group v-model="form.tags">
            <el-checkbox label="isNew">新品</el-checkbox>
            <el-checkbox label="isHot">热卖</el-checkbox>
            <el-checkbox label="isRecommend">推荐</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="priceDialogVisible" title="修改价格" width="400px">
      <el-form ref="priceFormRef" :model="priceForm" :rules="priceRules" label-width="80px">
        <el-form-item label="当前价格">
          <span class="current-price-text">¥{{ priceForm.currentPrice.toFixed(2) }}</span>
        </el-form-item>
        <el-form-item label="新价格" prop="newPrice">
          <el-input-number
            v-model="priceForm.newPrice"
            :min="0"
            :precision="2"
            placeholder="请输入新价格"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="priceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePrice" :loading="priceLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="stockDialogVisible" title="修改库存" width="400px">
      <el-form ref="stockFormRef" :model="stockForm" :rules="stockRules" label-width="80px">
        <el-form-item label="当前库存">
          <span class="current-stock-text">{{ stockForm.currentStock }}</span>
        </el-form-item>
        <el-form-item label="新库存" prop="newStock">
          <el-input-number
            v-model="stockForm.newStock"
            :min="0"
            placeholder="请输入新库存"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveStock" :loading="stockLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Refresh, 
  Plus, 
  Delete, 
  Edit, 
  Money, 
  CircleCheck, 
  CircleClose 
} from '@element-plus/icons-vue'

const loading = ref(false)
const submitLoading = ref(false)
const priceLoading = ref(false)
const stockLoading = ref(false)
const dialogVisible = ref(false)
const priceDialogVisible = ref(false)
const stockDialogVisible = ref(false)
const isEdit = ref(false)
const selectedIds = ref([])

const searchForm = reactive({
  keyword: '',
  categoryId: null,
  status: null
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const categories = ref([
  { id: 1, name: '数码家电' },
  { id: 2, name: '服饰鞋包' },
  { id: 3, name: '食品生鲜' },
  { id: 4, name: '家居家装' },
  { id: 5, name: '美妆个护' },
  { id: 6, name: '运动户外' },
  { id: 7, name: '图书文具' }
])

const formRef = ref(null)
const priceFormRef = ref(null)
const stockFormRef = ref(null)

const form = reactive({
  id: null,
  image: '',
  name: '',
  categoryId: null,
  description: '',
  price: 0,
  originalPrice: 0,
  stock: 0,
  status: 1,
  tags: []
})

const priceForm = reactive({
  id: null,
  currentPrice: 0,
  newPrice: 0
})

const stockForm = reactive({
  id: null,
  currentStock: 0,
  newStock: 0
})

const rules = reactive({
  image: [
    { required: true, message: '请上传商品图片', trigger: 'change' }
  ],
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '商品名称长度在2到100个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入售价', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' }
  ]
})

const priceRules = reactive({
  newPrice: [
    { required: true, message: '请输入新价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能为负数', trigger: 'blur' }
  ]
})

const stockRules = reactive({
  newStock: [
    { required: true, message: '请输入新库存', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能为负数', trigger: 'blur' }
  ]
})

const mockProductList = [
  {
    id: 1,
    name: 'Apple iPhone 15 Pro Max 256GB',
    description: 'A17 Pro芯片，钛金属设计，专业级摄像系统',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20product%20photo%20premium%20mobile%20phone%20white%20background%20professional%20ecommerce&image_size=square',
    categoryId: 1,
    categoryName: '数码家电',
    price: 9999.00,
    originalPrice: 10999.00,
    stock: 156,
    salesCount: 2568,
    status: 1,
    isNew: true,
    isHot: true,
    isRecommend: false,
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: 2,
    name: 'MacBook Pro 14英寸 M3 Pro',
    description: 'M3 Pro芯片，18GB统一内存，512GB固态硬盘',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=laptop%20product%20photo%20premium%20notebook%20computer%20white%20background%20ecommerce&image_size=square',
    categoryId: 1,
    categoryName: '数码家电',
    price: 14999.00,
    originalPrice: 15999.00,
    stock: 89,
    salesCount: 1234,
    status: 1,
    isNew: false,
    isHot: true,
    isRecommend: true,
    createTime: '2024-01-16 14:20:00'
  },
  {
    id: 3,
    name: '时尚休闲连帽卫衣',
    description: '舒适纯棉面料，经典版型，多色可选',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20hoodie%20sweatshirt%20product%20photo%20white%20background%20apparel%20ecommerce&image_size=square',
    categoryId: 2,
    categoryName: '服饰鞋包',
    price: 199.00,
    originalPrice: 399.00,
    stock: 5,
    salesCount: 8956,
    status: 1,
    isNew: false,
    isHot: true,
    isRecommend: false,
    createTime: '2024-01-17 09:15:00'
  },
  {
    id: 4,
    name: '无线蓝牙降噪耳机',
    description: '主动降噪技术，30小时续航，舒适佩戴',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wireless%20headphones%20product%20photo%20white%20background%20audio%20ecommerce&image_size=square',
    categoryId: 1,
    categoryName: '数码家电',
    price: 599.00,
    originalPrice: 899.00,
    stock: 234,
    salesCount: 5623,
    status: 0,
    isNew: true,
    isHot: false,
    isRecommend: true,
    createTime: '2024-01-18 16:45:00'
  },
  {
    id: 5,
    name: '智能手表运动版',
    description: '全天候健康监测，GPS定位，50米防水',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartwatch%20product%20photo%20white%20background%20wearable%20technology%20ecommerce&image_size=square',
    categoryId: 1,
    categoryName: '数码家电',
    price: 1299.00,
    originalPrice: 1599.00,
    stock: 167,
    salesCount: 3456,
    status: 1,
    isNew: false,
    isHot: true,
    isRecommend: false,
    createTime: '2024-01-19 11:30:00'
  },
  {
    id: 6,
    name: '简约商务双肩背包',
    description: '防泼水面料，大容量设计，多功能分区',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=business%20backpack%20product%20photo%20white%20background%20bag%20ecommerce&image_size=square',
    categoryId: 2,
    categoryName: '服饰鞋包',
    price: 299.00,
    originalPrice: 499.00,
    stock: 89,
    salesCount: 7890,
    status: 1,
    isNew: false,
    isHot: false,
    isRecommend: true,
    createTime: '2024-01-20 08:20:00'
  }
]

const productList = ref([])

const dialogTitle = computed(() => {
  return isEdit.value ? '编辑商品' : '新增商品'
})

const fetchProductList = () => {
  loading.value = true
  
  setTimeout(() => {
    let filteredList = [...mockProductList]
    
    if (searchForm.keyword) {
      filteredList = filteredList.filter(item => 
        item.name.includes(searchForm.keyword) || 
        item.description.includes(searchForm.keyword)
      )
    }
    
    if (searchForm.categoryId) {
      filteredList = filteredList.filter(item => 
        item.categoryId === searchForm.categoryId
      )
    }
    
    if (searchForm.status !== null) {
      filteredList = filteredList.filter(item => 
        item.status === searchForm.status
      )
    }
    
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    productList.value = filteredList.slice(start, end)
    pagination.total = filteredList.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.currentPage = 1
  fetchProductList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.categoryId = null
  searchForm.status = null
  pagination.currentPage = 1
  fetchProductList()
}

const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  fetchProductList()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  fetchProductList()
}

const handleAdd = () => {
  isEdit.value = false
  form.id = null
  form.image = ''
  form.name = ''
  form.categoryId = null
  form.description = ''
  form.price = 0
  form.originalPrice = 0
  form.stock = 0
  form.status = 1
  form.tags = []
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  form.id = row.id
  form.image = row.image
  form.name = row.name
  form.categoryId = row.categoryId
  form.description = row.description
  form.price = row.price
  form.originalPrice = row.originalPrice
  form.stock = row.stock
  form.status = row.status
  
  const tags = []
  if (row.isNew) tags.push('isNew')
  if (row.isHot) tags.push('isHot')
  if (row.isRecommend) tags.push('isRecommend')
  form.tags = tags
  
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除商品 "${row.name}" 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
    fetchProductList()
  }).catch(() => {})
}

const handleBatchDelete = () => {
  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedIds.value.length} 个商品吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量删除成功')
    fetchProductList()
  }).catch(() => {})
}

const handleBatchOnSale = () => {
  ElMessageBox.confirm(
    `确定要上架选中的 ${selectedIds.value.length} 个商品吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量上架成功')
    fetchProductList()
  }).catch(() => {})
}

const handleBatchOffSale = () => {
  ElMessageBox.confirm(
    `确定要下架选中的 ${selectedIds.value.length} 个商品吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量下架成功')
    fetchProductList()
  }).catch(() => {})
}

const handleToggleStatus = (row, status) => {
  const message = status ? '上架' : '下架'
  ElMessage.success(`商品 "${row.name}" 已${message}`)
}

const handleEditPrice = (row) => {
  priceForm.id = row.id
  priceForm.currentPrice = row.price
  priceForm.newPrice = row.price
  priceDialogVisible.value = true
}

const handleEditStock = (row) => {
  stockForm.id = row.id
  stockForm.currentStock = row.stock
  stockForm.newStock = row.stock
  stockDialogVisible.value = true
}

const handleSavePrice = async () => {
  if (!priceFormRef.value) return
  
  await priceFormRef.value.validate(async (valid) => {
    if (valid) {
      priceLoading.value = true
      
      setTimeout(() => {
        ElMessage.success('价格修改成功')
        priceLoading.value = false
        priceDialogVisible.value = false
        fetchProductList()
      }, 500)
    }
  })
}

const handleSaveStock = async () => {
  if (!stockFormRef.value) return
  
  await stockFormRef.value.validate(async (valid) => {
    if (valid) {
      stockLoading.value = true
      
      setTimeout(() => {
        ElMessage.success('库存修改成功')
        stockLoading.value = false
        stockDialogVisible.value = false
        fetchProductList()
      }, 500)
    }
  })
}

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB！')
    return false
  }
  return true
}

const handleUploadChange = (file) => {
  if (file.raw) {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.image = e.target.result
    }
    reader.readAsDataURL(file.raw)
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      
      setTimeout(() => {
        if (isEdit.value) {
          ElMessage.success('更新成功')
        } else {
          ElMessage.success('创建成功')
        }
        submitLoading.value = false
        dialogVisible.value = false
        fetchProductList()
      }, 500)
    }
  })
}

onMounted(() => {
  fetchProductList()
})
</script>

<style scoped>
.product-management {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 16px 24px;
  box-shadow: var(--shadow-light);
}

.search-form {
  flex-wrap: wrap;
}

.toolbar {
  display: flex;
  gap: 12px;
}

.table-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 16px;
  box-shadow: var(--shadow-light);
}

.pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.product-name-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
}

.product-name {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.price-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
}

.current-price {
  font-size: 16px;
  font-weight: 600;
  color: var(--danger-color);
}

.original-price {
  font-size: 12px;
  color: var(--text-secondary);
  text-decoration: line-through;
}

.stock-low {
  color: var(--danger-color);
  font-weight: 600;
}

.upload-area {
  width: 100%;
}

.avatar-uploader {
  display: block;
  width: 100%;
}

.product-image {
  width: 150px;
  height: 150px;
  object-fit: cover;
  border-radius: var(--border-radius-md);
  cursor: pointer;
}

.upload-placeholder {
  width: 150px;
  height: 150px;
  border: 2px dashed var(--border-color);
  border-radius: var(--border-radius-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-placeholder:hover {
  border-color: var(--primary-color);
  background-color: rgba(64, 158, 255, 0.05);
}

.upload-icon {
  font-size: 36px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.upload-text {
  font-size: 14px;
  color: var(--text-secondary);
}

.current-price-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--danger-color);
}

.current-stock-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
}
</style>