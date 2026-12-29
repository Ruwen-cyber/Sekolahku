import { supabase, getCurrentUserProfile } from './supabaseClient.js';
import { CONFIG } from './config.js';

const state = {
  school: { name: 'SMA Negeri 1 Nusantara', npsn: '20100123', accreditation: 'A', level: 'SMA', email: 'info@sman1nusantara.sch.id', phone: '(021) 555-0199' },
  menus: [
    { label: 'Beranda', slug: 'beranda' },
    { label: 'Profil', slug: 'profil' },
    { label: 'Guru & Tendik', slug: 'guru' },
    { label: 'Statistik Siswa', slug: 'statistik' },
    { label: 'Akademik', slug: 'akademik' },
    { label: 'Prestasi', slug: 'prestasi' },
    { label: 'Berita', slug: 'berita' },
    { label: 'Pengumuman', slug: 'pengumuman' },
    { label: 'Galeri', slug: 'galeri' },
    { label: 'Dokumen', slug: 'dokumen' },
    { label: 'PPDB Online', slug: 'ppdb' },
    { label: 'Kontak', slug: 'kontak' }
  ],
  user: null
};

function renderNavbar() {
  const navDesktop = document.getElementById('desktopMenuList');
  const navMobile = document.getElementById('mobileMenuList');
  if (!navDesktop || !navMobile) return;

  const maxVisible = 8;
  const visible = state.menus.slice(0, maxVisible);
  const overflow = state.menus.slice(maxVisible);

  let desktopHtml = visible.map(m =>
    `<li class="nav-item"><a class="nav-link" href="#${m.slug}" data-page="${m.slug}">${m.label}</a></li>`
  ).join('');

  if (overflow.length > 0) {
    desktopHtml += `
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">Lainnya</a>
        <ul class="dropdown-menu dropdown-menu-end shadow-sm">
          ${overflow.map(m => `<li><a class="dropdown-item" href="#${m.slug}" data-page="${m.slug}">${m.label}</a></li>`).join('')}
        </ul>
      </li>`;
  }
  navDesktop.innerHTML = desktopHtml;

  navMobile.innerHTML = state.menus.map(m =>
    `<a class="list-group-item list-group-item-action border-0 py-2" href="#${m.slug}" data-page="${m.slug}" data-bs-dismiss="offcanvas">${m.label}</a>`
  ).join('');
}

async function initApp() {
  renderNavbar();
  try {
    if (!CONFIG.SUPABASE_URL.includes('YOUR_PROJECT_ID')) {
      const { data: school } = await supabase.from('schools').select('*').eq('id', CONFIG.SCHOOL_ID).single();
      if (school) state.school = school;
      const { data: menus } = await supabase.from('menus').select('*').eq('school_id', CONFIG.SCHOOL_ID).eq('is_active', true).order('sort_order');
      if (menus && menus.length) {
        state.menus = menus.map(m => ({ label: m.title, slug: m.url.replace('#', '') }));
        renderNavbar();
      }
      state.user = await getCurrentUserProfile();
    }
  } catch (err) {
    console.warn('Mode demo aktif (Supabase belum dikonfigurasi):', err.message);
  }
  document.getElementById('schoolNameDisplay').textContent = state.school.name;
  document.getElementById('npsnDisplay').textContent = state.school.npsn;
  document.getElementById('accreditationDisplay').textContent = state.school.accreditation;
}

document.addEventListener('DOMContentLoaded', initApp);
