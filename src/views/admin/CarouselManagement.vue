<template>
  <div class="carousel-management">
    <div class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="标题">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入标题"
            clearable
            prefix-icon="Search"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="显示" :value="1" />
            <el-option label="隐藏" :value="0" />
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
        新增轮播图
      </el-button>
    </div>

    <div class="table-card">
      <el-table
        :data="carouselList"
        v-loading="loading"
        border
        stripe
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="image" label="图片" width="200" align="center">
          <template #default="{ row }">
            <el-image
              :src="row.image"
              :preview-src-list="[row.image]"
              fit="cover"
              style="width: 160px; height: 90px; border-radius: 4px; cursor: pointer;"
            />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="180" />
        <el-table-column prop="description" label="描述" min-width="250" />
        <el-table-column prop="link" label="链接地址" min-width="200">
          <template #default="{ row }">
            <span v-if="row.link" class="link-text">{{ row.link }}</span>
            <span v-else class="no-link">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              active-text="显示"
              inactive-text="隐藏"
              @change="(val) => handleToggleStatus(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="160" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handlePreview(row)">
              <el-icon><View /></el-icon>
              预览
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
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="图片" prop="image">
          <div class="upload-area">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :on-change="handleUploadChange"
              :before-upload="beforeUpload"
              accept="image/*"
            >
              <img v-if="form.image" :src="form.image" class="carousel-image" />
              <div v-else class="upload-placeholder">
                <el-icon class="upload-icon"><Plus /></el-icon>
                <span class="upload-text">点击上传图片</span>
                <span class="upload-hint">建议尺寸 1200 x 400 像素</span>
              </div>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入轮播图标题" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入轮播图描述"
            :rows="3"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="链接地址" prop="link">
          <el-input v-model="form.link" placeholder="请输入跳转链接（可选）" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" placeholder="数字越小越靠前" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">显示</el-radio>
            <el-radio :value="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="previewVisible"
      title="轮播图预览"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="preview-content">
        <div class="preview-image-wrapper">
          <img :src="previewItem.image" :alt="previewItem.title" class="preview-image" />
        </div>
        <div class="preview-info">
          <h3 class="preview-title">{{ previewItem.title }}</h3>
          <p class="preview-desc" v-if="previewItem.description">{{ previewItem.description }}</p>
          <div class="preview-meta">
            <span class="meta-item">
              <el-tag :type="previewItem.status === 1 ? 'success' : 'info'" size="small">
                {{ previewItem.status === 1 ? '显示中' : '已隐藏' }}
              </el-tag>
            </span>
            <span class="meta-item" v-if="previewItem.link">
              <el-icon><Link /></el-icon>
              {{ previewItem.link }}
            </span>
            <span class="meta-item">
              <el-icon><Sort /></el-icon>
              排序: {{ previewItem.sort }}
            </span>
          </div>
        </div>
      </div>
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
  View, 
  Link, 
  Sort 
} from '@element-plus/icons-vue'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const previewVisible = ref(false)
const isEdit = ref(false)

const searchForm = reactive({
  title: '',
  status: null
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const formRef = ref(null)
const form = reactive({
  id: null,
  image: '',
  title: '',
  description: '',
  link: '',
  sort: 0,
  status: 1
})

const previewItem = reactive({
  id: null,
  image: '',
  title: '',
  description: '',
  link: '',
  sort: 0,
  status: 1
})

const rules = reactive({
  image: [
    { required: true, message: '请上传轮播图图片', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入轮播图标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在2到50个字符', trigger: 'blur' }
  ],
  description: [
    { max: 200, message: '描述不能超过200个字符', trigger: 'blur' }
  ]
})

const mockCarouselList = [
  { 
    id: 1, 
    title: '限时特惠', 
    description: '精选好物，低至5折起', 
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electronics%20sale%20banner%20with%20smartphones%20and%20laptops%20modern%20clean%20design&image_size=landscape_16_9',
    link: '/promotion',
    sort: 1,
    status: 1, 
    createTime: '2024-01-15 10:30:00' 
  },
  { 
    id: 2, 
    title: '新品上市', 
    description: '最新潮流，抢先体验', 
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20new%20arrivals%20banner%20clothing%20and%20accessories%20modern%20style&image_size=landscape_16_9',
    link: '/new-products',
    sort: 2,
    status: 1, 
    createTime: '2024-01-16 14:20:00' 
  },
  { 
    id: 3, 
    title: '品质生活', 
    description: '家居好物，提升生活品质', 
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=home%20decor%20and%20furniture%20banner%20cozy%20living%20room%20modern%20interior&image_size=landscape_16_9',
    link: '/home-goods',
    sort: 3,
    status: 0, 
    createTime: '2024-01-17 09:15:00' 
  },
  { 
    id: 4, 
    title: '数码狂欢节', 
    description: '数码产品限时特惠', 
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=technology%20gadgets%20sale%20banner%20modern%20electronics%20colorful%20design&image_size=landscape_16_9',
    link: '/tech-sale',
    sort: 4,
    status: 1, 
    createTime: '2024-01-18 16:45:00' 
  },
  { 
    id: 5, 
    title: '美妆盛典', 
    description: '精选美妆，限时折扣', 
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beauty%20cosmetics%20sale%20banner%20makeup%20products%20elegant%20design&image_size=landscape_16_9',
    link: '/beauty',
    sort: 5,
    status: 1, 
    createTime: '2024-01-19 11:30:00' 
  }
]

const carouselList = ref([])

const dialogTitle = computed(() => {
  return isEdit.value ? '编辑轮播图' : '新增轮播图'
})

const fetchCarouselList = () => {
  loading.value = true
  
  setTimeout(() => {
    let filteredList = [...mockCarouselList]
    
    if (searchForm.title) {
      filteredList = filteredList.filter(item => 
        item.title.includes(searchForm.title)
      )
    }
    
    if (searchForm.status !== null) {
      filteredList = filteredList.filter(item => 
        item.status === searchForm.status
      )
    }
    
    filteredList.sort((a, b) => a.sort - b.sort)
    
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    carouselList.value = filteredList.slice(start, end)
    pagination.total = filteredList.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.currentPage = 1
  fetchCarouselList()
}

const handleReset = () => {
  searchForm.title = ''
  searchForm.status = null
  pagination.currentPage = 1
  fetchCarouselList()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  fetchCarouselList()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  fetchCarouselList()
}

const handleAdd = () => {
  isEdit.value = false
  form.id = null
  form.image = ''
  form.title = ''
  form.description = ''
  form.link = ''
  form.sort = 0
  form.status = 1
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  form.id = row.id
  form.image = row.image
  form.title = row.title
  form.description = row.description
  form.link = row.link
  form.sort = row.sort
  form.status = row.status
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除轮播图 "${row.title}" 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
    fetchCarouselList()
  }).catch(() => {})
}

const handleToggleStatus = (row, status) => {
  const message = status ? '显示' : '隐藏'
  ElMessage.success(`轮播图 "${row.title}" 已${message}`)
}

const handlePreview = (row) => {
  previewItem.id = row.id
  previewItem.image = row.image
  previewItem.title = row.title
  previewItem.description = row.description
  previewItem.link = row.link
  previewItem.sort = row.sort
  previewItem.status = row.status
  previewVisible.value = true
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
        fetchCarouselList()
      }, 500)
    }
  })
}

onMounted(() => {
  fetchCarouselList()
})
</script>

<style scoped>
.carousel-management {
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

.link-text {
  color: var(--primary-color);
  font-size: 13px;
  word-break: break-all;
}

.no-link {
  color: var(--text-secondary);
}

.upload-area {
  width: 100%;
}

.avatar-uploader {
  display: block;
  width: 100%;
}

.carousel-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: var(--border-radius-md);
  cursor: pointer;
}

.upload-placeholder {
  width: 100%;
  height: 200px;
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
  color: var(--text-primary);
  margin-bottom: 4px;
}

.upload-hint {
  font-size: 12px;
  color: var(--text-secondary);
}

.preview-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.preview-image-wrapper {
  width: 100%;
  border-radius: var(--border-radius-md);
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: auto;
  display: block;
}

.preview-info {
  padding: 10px 0;
}

.preview-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.preview-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0 0 16px 0;
}

.preview-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--text-secondary);
}
</style>