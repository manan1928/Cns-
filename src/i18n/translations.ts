export type Language = 'id' | 'en';

export interface Translations {
  common: {
    brandName: string;
    gradeLabel: string;
    cancel: string;
    save: string;
    edit: string;
    delete: string;
    copy: string;
    copied: string;
    clearSearch: string;
    yesContinue: string;
    closeDialog: string;
    guardian: string;
    optional: string;
    unnamedRecord: string;
  };
  nav: {
    mainAria: string;
    mobileAria: string;
    gate: string;
    gateShort: string;
    board: string;
    boardShort: string;
    admin: string;
    adminShort: string;
    history: string;
    historyShort: string;
    tvScreen: string;
    switchToEnglish: string;
    switchToIndonesian: string;
  };
  toasts: {
    sentAutoWa: string;
    waCopied: string;
    callingStudents: (names: string, plate?: string) => string;
    repeatingCall: (name: string) => string;
    dismissedFromBoard: (name: string) => string;
    boardCleared: string;
    studentAdded: (name: string) => string;
    studentUpdated: (name: string) => string;
    studentDeleted: (name: string) => string;
    resetSampleDone: string;
    historyCleared: string;
    waSettingsSaved: string;
    openWhatsApp: string;
  };
  gate: {
    searchSectionAria: string;
    searchLabel: string;
    searchHint: string;
    waGroupPrefix: (name: string) => string;
    setupWaGroup: string;
    searchPlaceholder: string;
    quickAccessTitle: string;
    multipleMatches: (count: number) => string;
    otherMatches: string;
    notFoundTitle: (query: string) => string;
    notFoundDesc: string;
    resultCardAria: string;
    noPlateRegistered: string;
    arrivedAtGate: (time: string) => string;
    siblingsConnected: (count: number) => string;
    selectStudentAria: (name: string) => string;
    guardianLabel: (name: string) => string;
    otherRegisteredVehicles: string;
    statusBeingCalled: string;
    callAgainCount: (count: number) => string;
    callMultipleStudents: (count: number) => string;
    callStudent: string;
    callAndSendWa: string;
    searchAnother: string;
    waGroupTextLabel: string;
    openGroup: string;
    speakingNotice: string;
    activeQueueAria: string;
    activeQueueTitle: string;
    waitingStudentsCount: (count: number) => string;
    openTvScreen: string;
    clearBoardBtn: string;
    emptyQueueTitle: string;
    emptyQueueDesc: string;
    calledAt: (time: string) => string;
    calledAtGuardian: (time: string, guardian: string) => string;
    statusCalledBadge: string;
    repeatBtn: string;
    sendWaBtn: string;
    removeFromQueueAria: (name: string) => string;
  };
  board: {
    title: string;
    subtitle: (date: string) => string;
    autoSpeakOn: string;
    autoSpeakOff: string;
    exitTvMode: string;
    enterTvMode: string;
    activeCallsTitle: string;
    activeCallsDesc: string;
    todayCallsTitle: string;
    todayCallsDesc: string;
    clearBoardBtn: string;
    bulkShareText: (count: number) => string;
    sendAllToWa: string;
    copyList: string;
    voiceBannerTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    statusCalled: string;
    guardianLabel: string;
    callOrdinal: (count: number) => string;
    repeatCallBtn: string;
    sendToWaGroupBtn: string;
    dismissCardAria: (name: string) => string;
  };
  history: {
    title: string;
    subtitle: (shown: number, total: number) => string;
    downloadCsv: string;
    clearLog: string;
    searchPlaceholder: string;
    dateFilterAria: string;
    today: string;
    allDates: string;
    emptyTitle: string;
    emptyDesc: string;
    colDate: string;
    colStudent: string;
    colLevel: string;
    colPlateVehicle: string;
    colGuardian: string;
    colArrivedGate: string;
    colCalled: string;
    colLoggedAt: string;
    colDuration: string;
    mobileArrived: string;
    mobileCalled: string;
    mobileLogged: string;
    csvHeaders: [string, string, string, string, string, string, string, string, string, string, string];
    csvFilenamePrefix: string;
    csvAllSuffix: string;
    confirmClearTitle: string;
    confirmClearDesc: string;
    confirmClearBtn: string;
  };
  admin: {
    totalSummaryLabel: string;
    resetInitialData: string;
    labelStudentName: string;
    placeholderStudentName: string;
    labelLevel: string;
    selectLevelPlaceholder: string;
    labelClass: string;
    placeholderClass: string;
    labelVehicleType: string;
    placeholderVehicleType: string;
    labelPlate: string;
    placeholderPlate: string;
    labelPickupName: string;
    placeholderPickupName: string;
    extraOptionsShow: string;
    extraOptionsHide: string;
    labelEmergencyWa: string;
    placeholderEmergencyWa: string;
    extraVehiclesTitle: string;
    addExtraVehicleBtn: string;
    extraVehicleNumber: (num: number) => string;
    removeVehicleBtn: string;
    labelOptionalNote: string;
    placeholderOptionalNote: string;
    formHelperText: string;
    errAtLeastOneField: string;
    editingBanner: (name: string) => string;
    clearFormBtn: string;
    addDataBtn: string;
    saveChangesBtn: string;
    filterLevelLabel: string;
    allLevelsOption: string;
    searchDataLabel: string;
    searchPlaceholder: string;
    clearFilterAria: string;
    emptyTitle: string;
    emptyDesc: string;
    colNo: string;
    colStudentName: string;
    colLevel: string;
    colClass: string;
    colVehicle: string;
    colPlate: string;
    colPickup: string;
    colActions: string;
    siblingsWith: (names: string) => string;
    editStudentAria: (name: string) => string;
    deleteStudentAria: (name: string) => string;
    emergencyWaShort: string;
    confirmDeleteTitle: string;
    confirmDeleteDesc: (name: string, kelas: string) => string;
    confirmDeleteBtn: string;
    confirmResetTitle: string;
    confirmResetDesc: string;
    confirmResetBtn: string;
  };
  waModal: {
    title: string;
    subtitle: (formatExample: string) => string;
    formatExample: string;
    closeAria: string;
    serverActiveTitle: string;
    serverInactiveTitle: string;
    serverActiveDesc: (groupName: string | null) => string;
    serverInactiveDesc: string;
    labelGroupName: string;
    placeholderGroupName: string;
    labelGroupLink: string;
    invalidLinkError: string;
    toggleAutoCopy: string;
    toggleIncludeVehicle: string;
    previewTitle: string;
    testSendBtn: string;
    openGroupBtn: string;
    defaultGroupName: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  id: {
    common: {
      brandName: 'Cahaya Bangsa School',
      gradeLabel: 'Kelas',
      cancel: 'Batal',
      save: 'Simpan',
      edit: 'Edit',
      delete: 'Hapus',
      copy: 'Salin',
      copied: 'Tersalin',
      clearSearch: 'Hapus pencarian',
      yesContinue: 'Ya, Lanjutkan',
      closeDialog: 'Tutup dialog',
      guardian: 'Pengantar',
      optional: 'Opsional',
      unnamedRecord: 'Data Penjemputan',
    },
    nav: {
      mainAria: 'Navigasi Utama',
      mobileAria: 'Navigasi Mobile',
      gate: 'Gerbang Masuk',
      gateShort: 'Gerbang',
      board: 'Papan Antrean',
      boardShort: 'Antrean',
      admin: 'Data Siswa',
      adminShort: 'Data',
      history: 'Riwayat',
      historyShort: 'Riwayat',
      tvScreen: 'Layar TV',
      switchToEnglish: 'Ubah bahasa ke Inggris',
      switchToIndonesian: 'Ubah bahasa ke Indonesia',
    },
    toasts: {
      sentAutoWa: 'Terkirim otomatis ke Grup WA.',
      waCopied: 'Pesan WA tersalin!',
      callingStudents: (names, plate) =>
        plate ? `Memanggil ${names} (${plate})` : `Memanggil ${names}`,
      repeatingCall: (name) => `Mengulangi panggilan ${name}`,
      dismissedFromBoard: (name) => `${name} dihapus dari papan panggilan.`,
      boardCleared: 'Seluruh daftar panggilan aktif telah dibersihkan.',
      studentAdded: (name) => `Data ${name} berhasil ditambahkan.`,
      studentUpdated: (name) => `Data ${name} berhasil diperbarui.`,
      studentDeleted: (name) => `Data ${name} telah dihapus.`,
      resetSampleDone: 'Data siswa dikembalikan ke data awal.',
      historyCleared: 'Seluruh log riwayat penjemputan telah dibersihkan.',
      waSettingsSaved: 'Pengaturan Grup WhatsApp berhasil disimpan.',
      openWhatsApp: 'Buka WhatsApp',
    },
    gate: {
      searchSectionAria: 'Pencarian Siswa & Plat Nomor Kendaraan',
      searchLabel: 'Cari Plat Nomor atau Nama Siswa',
      searchHint: 'Ketik plat nomor (tanpa spasi tetap cocok), nama siswa, atau jenjang',
      waGroupPrefix: (name) => `Grup WA: ${name}`,
      setupWaGroup: 'Atur Grup WA',
      searchPlaceholder: 'Contoh: B 1428 KLA, be4821yz, atau Alya',
      quickAccessTitle: 'Ketuk cepat kendaraan terdaftar:',
      multipleMatches: (count) =>
        `Ditemukan ${count} kecocokan — pilih salah satu:`,
      otherMatches: 'Kecocokan lain:',
      notFoundTitle: (query) => `Pencarian "${query}" tidak ditemukan`,
      notFoundDesc:
        'Periksa kembali plat nomor atau nama siswa, atau tambahkan data baru di tab Data Siswa.',
      resultCardAria: 'Kartu Hasil Pencarian Siswa',
      noPlateRegistered: 'Tanpa Plat Terdaftar',
      arrivedAtGate: (time) => `Tiba di gerbang ${time}`,
      siblingsConnected: (count) => `${count} Siswa Terhubung (Kakak-Beradik)`,
      selectStudentAria: (name) => `Pilih ${name}`,
      guardianLabel: (name) => `Pengantar: ${name}`,
      otherRegisteredVehicles: 'Kendaraan terdaftar lainnya:',
      statusBeingCalled: 'Sedang Dipanggil',
      callAgainCount: (count) => `Panggil Ulang (${count})`,
      callMultipleStudents: (count) => `Panggil ${count} Siswa`,
      callStudent: 'Panggil Siswa',
      callAndSendWa: 'Panggil & Kirim ke WA',
      searchAnother: 'Cari Lain',
      waGroupTextLabel: 'Teks Grup WA:',
      openGroup: 'Buka Grup',
      speakingNotice:
        'Sedang membacakan pengumuman suara ke ruang tunggu...',
      activeQueueAria: 'Daftar Panggilan Aktif',
      activeQueueTitle: 'Panggilan Aktif',
      waitingStudentsCount: (count) => `${count} siswa sedang dipanggil`,
      openTvScreen: 'Buka Layar TV',
      clearBoardBtn: 'Bersihkan',
      emptyQueueTitle: 'Belum ada panggilan aktif',
      emptyQueueDesc:
        'Ketik plat nomor kendaraan atau nama siswa untuk memanggil.',
      calledAt: (time) => `Dipanggil ${time}`,
      calledAtGuardian: (time, guardian) =>
        `Dipanggil ${time} · Pengantar: ${guardian}`,
      statusCalledBadge: 'Dipanggil',
      repeatBtn: 'Panggil Ulang',
      sendWaBtn: 'Kirim WA',
      removeFromQueueAria: (name) => `Hapus ${name} dari papan`,
    },
    board: {
      title: 'Papan Panggilan Siswa',
      subtitle: (date) => `${date} · Layar Informasi Ruang Tunggu`,
      autoSpeakOn: 'Suara Otomatis Aktif',
      autoSpeakOff: 'Suara Layar Bisukan',
      exitTvMode: 'Keluar Layar TV',
      enterTvMode: 'Mode Layar TV',
      activeCallsTitle: 'Sedang Dipanggil',
      activeCallsDesc: 'Daftar panggilan aktif di layar',
      todayCallsTitle: 'Panggilan Hari Ini',
      todayCallsDesc: 'Otomatis tercatat di riwayat',
      clearBoardBtn: 'Bersihkan Layar',
      bulkShareText: (count) =>
        `Bagikan ${count} daftar siswa yang sedang dipanggil ke Grup WhatsApp sekolah:`,
      sendAllToWa: 'Kirim Semua ke Grup WA',
      copyList: 'Salin Daftar',
      voiceBannerTitle: 'Panggilan Suara Berlangsung',
      emptyTitle: 'Belum Ada Panggilan Siswa Saat Ini',
      emptyDesc:
        'Siswa yang dipanggil dari pos gerbang akan tampil otomatis di layar ini beserta pengumuman suara.',
      statusCalled: 'Dipanggil',
      guardianLabel: 'Pengantar:',
      callOrdinal: (count) => `· Panggilan ke-${count}`,
      repeatCallBtn: 'Panggil Ulang',
      sendToWaGroupBtn: 'Kirim ke Grup WA',
      dismissCardAria: (name) => `Hapus ${name} dari layar`,
    },
    history: {
      title: 'Riwayat Panggilan Penjemputan',
      subtitle: (shown, total) =>
        `${shown} catatan ditampilkan dari total ${total} panggilan tercatat`,
      downloadCsv: 'Unduh CSV',
      clearLog: 'Bersihkan Log',
      searchPlaceholder: 'Cari nama siswa, jenjang, plat nomor, atau pengantar...',
      dateFilterAria: 'Filter berdasarkan tanggal',
      today: 'Hari Ini',
      allDates: 'Semua Tanggal',
      emptyTitle: 'Belum ada catatan panggilan',
      emptyDesc:
        'Catatan otomatis tersimpan setiap kali petugas memanggil siswa.',
      colDate: 'Tanggal',
      colStudent: 'Siswa',
      colLevel: 'Jenjang',
      colPlateVehicle: 'Plat & Kendaraan',
      colGuardian: 'Pengantar',
      colArrivedGate: 'Tiba di Gerbang',
      colCalled: 'Waktu Dipanggil',
      colLoggedAt: 'Tercatat',
      colDuration: 'Respon',
      mobileArrived: 'Tiba Gerbang',
      mobileCalled: 'Dipanggil',
      mobileLogged: 'Tercatat',
      csvHeaders: [
        'Tanggal',
        'Nama Siswa',
        'Jenjang',
        'Kelas',
        'Plat Nomor',
        'Kendaraan',
        'Pengantar',
        'Mobil Tiba di Gerbang',
        'Waktu Dipanggil',
        'Waktu Tercatat',
        'Respon',
      ],
      csvFilenamePrefix: 'riwayat-panggilan-cahaya-bangsa',
      csvAllSuffix: 'semua',
      confirmClearTitle: 'Hapus Seluruh Riwayat Panggilan?',
      confirmClearDesc:
        'Semua catatan riwayat panggilan yang tersimpan akan dihapus secara permanen.',
      confirmClearBtn: 'Ya, Hapus Semua Log',
    },
    admin: {
      totalSummaryLabel: 'Total data siswa & kendaraan',
      resetInitialData: 'Reset Data Awal',
      labelStudentName: 'Nama siswa (opsional)',
      placeholderStudentName: 'Contoh: ibrahim / Alya Putri',
      labelLevel: 'Jenjang pendidikan (opsional)',
      selectLevelPlaceholder: 'Pilih jenjang (opsional)',
      labelClass: 'Kelas (opsional)',
      placeholderClass: 'Contoh: g1 / 4B / TK Besar',
      labelVehicleType: 'Jenis kendaraan (opsional)',
      placeholderVehicleType: 'Contoh: mobil / Mobil MPV / Motor',
      labelPlate: 'Nomor polisi (opsional)',
      placeholderPlate: 'Contoh: be 1232 / B 1428 KLA',
      labelPickupName: 'Nama pengantar (opsional)',
      placeholderPickupName: 'Contoh: Ibu Sari / pak budi',
      extraOptionsShow: '+ WA darurat & kendaraan tambahan (opsional)',
      extraOptionsHide: 'Sembunyikan WA darurat & kendaraan tambahan',
      labelEmergencyWa: 'Nomor WhatsApp darurat (opsional)',
      placeholderEmergencyWa: 'Contoh: 081234567890',
      extraVehiclesTitle: 'Kendaraan tambahan (opsional)',
      addExtraVehicleBtn: 'Tambah kendaraan lain',
      extraVehicleNumber: (num) => `Kendaraan tambahan #${num}`,
      removeVehicleBtn: 'Hapus',
      labelOptionalNote: 'Keterangan (opsional)',
      placeholderOptionalNote: 'Mobil Ayah / Ibu',
      formHelperText:
        'Semua kolom opsional · Huruf besar maupun kecil disimpan apa adanya',
      errAtLeastOneField:
        'Isi minimal salah satu kolom terlebih dahulu sebelum menyimpan data.',
      editingBanner: (name) => `Sedang mengedit data: ${name}`,
      clearFormBtn: 'Bersihkan',
      addDataBtn: 'Tambah data',
      saveChangesBtn: 'Simpan perubahan',
      filterLevelLabel: 'Filter jenjang',
      allLevelsOption: 'Semua jenjang',
      searchDataLabel: 'Cari data',
      searchPlaceholder: 'Cari nama, kelas, pelat, atau kendaraan...',
      clearFilterAria: 'Hapus filter',
      emptyTitle: 'Data siswa belum ditemukan',
      emptyDesc:
        'Ubah filter jenjang/kata kunci pencarian atau tambahkan data baru di formulir di atas.',
      colNo: 'No',
      colStudentName: 'Nama siswa',
      colLevel: 'Jenjang',
      colClass: 'Kelas',
      colVehicle: 'Kendaraan',
      colPlate: 'Nomor polisi',
      colPickup: 'Pengantar',
      colActions: 'Aksi',
      siblingsWith: (names) => `Kakak-beradik: ${names}`,
      editStudentAria: (name) => `Edit ${name}`,
      deleteStudentAria: (name) => `Hapus ${name}`,
      emergencyWaShort: 'WA:',
      confirmDeleteTitle: 'Hapus Data Siswa?',
      confirmDeleteDesc: (name, kelas) =>
        kelas
          ? `Data ${name} (Kelas ${kelas}) beserta daftar kendaraan terhubung akan dihapus secara permanen dari penyimpanan.`
          : `Data ${name} beserta daftar kendaraan terhubung akan dihapus secara permanen dari penyimpanan.`,
      confirmDeleteBtn: 'Ya, Hapus Data',
      confirmResetTitle: 'Kembalikan Data Awal?',
      confirmResetDesc:
        'Daftar siswa dan kendaraan akan dikembalikan ke 3 data contoh awal (Preschool, Elementary School, Junior High School). Riwayat panggilan tidak dihapus.',
      confirmResetBtn: 'Ya, Kembalikan Data',
    },
    waModal: {
      title: 'Grup WhatsApp Sekolah',
      subtitle: (fmt) => `Format ringkas otomatis: ${fmt}`,
      formatExample: 'NAMA SISWA KELAS ...',
      closeAria: 'Tutup pengaturan Grup WhatsApp',
      serverActiveTitle: 'Kirim Otomatis Server Aktif',
      serverInactiveTitle: 'Mode Otomatis Gateway Belum Terpasang',
      serverActiveDesc: (groupName) =>
        `Setiap kali siswa dipanggil, pesan langsung masuk otomatis ke grup${groupName ? ` (${groupName})` : ''}.`,
      serverInactiveDesc:
        'Untuk masuk 100% otomatis tanpa buka aplikasi WA, isi WHATSAPP_WEBHOOK_URL & WHATSAPP_GROUP_ID di Secrets server. Tanpa itu, gunakan tombol "Panggil & Kirim ke WA" untuk kirim dalam 1 ketukan.',
      labelGroupName: 'Nama Grup WA (Opsional)',
      placeholderGroupName: 'Contoh: Grup Penjemputan Cahaya Bangsa',
      labelGroupLink: 'Link Grup WhatsApp (Opsional)',
      invalidLinkError:
        'Masukkan link grup WhatsApp yang valid (diawali https://chat.whatsapp.com/... atau https://wa.me/...).',
      toggleAutoCopy: 'Otomatis salin teks saat panggil siswa',
      toggleIncludeVehicle: 'Tambahkan info plat & mobil di pesan',
      previewTitle: 'Contoh Pesan di Grup WA',
      testSendBtn: 'Uji Kirim ke WA',
      openGroupBtn: 'Buka Grup WA',
      defaultGroupName: 'Grup Penjemputan Cahaya Bangsa School',
    },
  },
  en: {
    common: {
      brandName: 'Cahaya Bangsa School',
      gradeLabel: 'Grade',
      cancel: 'Cancel',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      copy: 'Copy',
      copied: 'Copied',
      clearSearch: 'Clear search',
      yesContinue: 'Yes, Continue',
      closeDialog: 'Close dialog',
      guardian: 'Pickup by',
      optional: 'Optional',
      unnamedRecord: 'Pickup Record',
    },
    nav: {
      mainAria: 'Main Navigation',
      mobileAria: 'Mobile Navigation',
      gate: 'Gate Entry',
      gateShort: 'Gate',
      board: 'Call Board',
      boardShort: 'Board',
      admin: 'Student Data',
      adminShort: 'Students',
      history: 'History',
      historyShort: 'History',
      tvScreen: 'TV Display',
      switchToEnglish: 'Switch language to English',
      switchToIndonesian: 'Switch language to Indonesian',
    },
    toasts: {
      sentAutoWa: 'Sent automatically to WhatsApp Group.',
      waCopied: 'WhatsApp message copied!',
      callingStudents: (names, plate) =>
        plate ? `Calling ${names} (${plate})` : `Calling ${names}`,
      repeatingCall: (name) => `Repeating call for ${name}`,
      dismissedFromBoard: (name) => `${name} removed from the call board.`,
      boardCleared: 'All active calls cleared from the board.',
      studentAdded: (name) => `${name}'s record has been added.`,
      studentUpdated: (name) => `${name}'s record has been updated.`,
      studentDeleted: (name) => `${name}'s record has been deleted.`,
      resetSampleDone: 'Student records restored to initial sample data.',
      historyCleared: 'All pickup call history logs have been cleared.',
      waSettingsSaved: 'WhatsApp Group settings saved.',
      openWhatsApp: 'Open WhatsApp',
    },
    gate: {
      searchSectionAria: 'Student & License Plate Search',
      searchLabel: 'Search License Plate or Student Name',
      searchHint: 'Enter license plate (spaces optional), student name, or school level',
      waGroupPrefix: (name) => `WA Group: ${name}`,
      setupWaGroup: 'Set WA Group',
      searchPlaceholder: 'Example: B 1428 KLA, be4821yz, or Alya',
      quickAccessTitle: 'Quick tap registered vehicle:',
      multipleMatches: (count) =>
        `Found ${count} matching results — select one:`,
      otherMatches: 'Other matches:',
      notFoundTitle: (query) => `No match found for "${query}"`,
      notFoundDesc:
        'Check the license plate or student name, or add a new record in the Student Data tab.',
      resultCardAria: 'Student Search Result Card',
      noPlateRegistered: 'No Plate Registered',
      arrivedAtGate: (time) => `Arrived at gate ${time}`,
      siblingsConnected: (count) => `${count} Students Linked (Siblings)`,
      selectStudentAria: (name) => `Select ${name}`,
      guardianLabel: (name) => `Pickup by: ${name}`,
      otherRegisteredVehicles: 'Other registered vehicles:',
      statusBeingCalled: 'Called',
      callAgainCount: (count) => `Call Again (${count})`,
      callMultipleStudents: (count) => `Call ${count} Students`,
      callStudent: 'Call Student',
      callAndSendWa: 'Call & Send to WA',
      searchAnother: 'Search Another',
      waGroupTextLabel: 'WA Group Text:',
      openGroup: 'Open Group',
      speakingNotice:
        'Broadcasting voice announcement to the waiting room...',
      activeQueueAria: 'Active Call Queue',
      activeQueueTitle: 'Active Calls',
      waitingStudentsCount: (count) =>
        count === 1
          ? '1 student currently called'
          : `${count} students currently called`,
      openTvScreen: 'Open TV Screen',
      clearBoardBtn: 'Clear All',
      emptyQueueTitle: 'No active calls yet',
      emptyQueueDesc:
        'Enter a license plate number or student name to make a call.',
      calledAt: (time) => `Called ${time}`,
      calledAtGuardian: (time, guardian) =>
        `Called ${time} · Pickup by: ${guardian}`,
      statusCalledBadge: 'Called',
      repeatBtn: 'Call Again',
      sendWaBtn: 'Send WA',
      removeFromQueueAria: (name) => `Remove ${name} from board`,
    },
    board: {
      title: 'Student Pickup Call Board',
      subtitle: (date) => `${date} · Waiting Room Information Display`,
      autoSpeakOn: 'Auto Voice On',
      autoSpeakOff: 'Display Voice Muted',
      exitTvMode: 'Exit TV Mode',
      enterTvMode: 'TV Display Mode',
      activeCallsTitle: 'Active Calls',
      activeCallsDesc: 'Currently displayed on screen',
      todayCallsTitle: "Today's Calls",
      todayCallsDesc: 'Automatically saved to history',
      clearBoardBtn: 'Clear Screen',
      bulkShareText: (count) =>
        `Share ${count} called student(s) list to the school WhatsApp Group:`,
      sendAllToWa: 'Send All to WA Group',
      copyList: 'Copy List',
      voiceBannerTitle: 'Voice Announcement Active',
      emptyTitle: 'No Student Calls Right Now',
      emptyDesc:
        'Students called from the gate post will appear automatically on this screen with voice announcements.',
      statusCalled: 'Called',
      guardianLabel: 'Pickup by:',
      callOrdinal: (count) => `· Call #${count}`,
      repeatCallBtn: 'Call Again',
      sendToWaGroupBtn: 'Send to WA Group',
      dismissCardAria: (name) => `Remove ${name} from screen`,
    },
    history: {
      title: 'Pickup Call History',
      subtitle: (shown, total) =>
        `Showing ${shown} record(s) out of ${total} total logged calls`,
      downloadCsv: 'Download CSV',
      clearLog: 'Clear Log',
      searchPlaceholder: 'Search student name, level, license plate, or guardian...',
      dateFilterAria: 'Filter by date',
      today: 'Today',
      allDates: 'All Dates',
      emptyTitle: 'No call records yet',
      emptyDesc:
        'Records are saved automatically whenever staff call a student.',
      colDate: 'Date',
      colStudent: 'Student',
      colLevel: 'Level',
      colPlateVehicle: 'Plate & Vehicle',
      colGuardian: 'Pickup By',
      colArrivedGate: 'Arrived at Gate',
      colCalled: 'Called At',
      colLoggedAt: 'Logged',
      colDuration: 'Response',
      mobileArrived: 'At Gate',
      mobileCalled: 'Called',
      mobileLogged: 'Logged',
      csvHeaders: [
        'Date',
        'Student Name',
        'Level',
        'Grade',
        'License Plate',
        'Vehicle',
        'Pickup By',
        'Arrived at Gate',
        'Called At',
        'Logged At',
        'Response',
      ],
      csvFilenamePrefix: 'pickup-calls-cahaya-bangsa',
      csvAllSuffix: 'all',
      confirmClearTitle: 'Clear All Call History?',
      confirmClearDesc:
        'All saved pickup call log entries will be permanently deleted.',
      confirmClearBtn: 'Yes, Clear All Logs',
    },
    admin: {
      totalSummaryLabel: 'Total student & vehicle records',
      resetInitialData: 'Reset Sample Data',
      labelStudentName: 'Student name (optional)',
      placeholderStudentName: 'Example: ibrahim / Alya Putri',
      labelLevel: 'Education level (optional)',
      selectLevelPlaceholder: 'Select level (optional)',
      labelClass: 'Grade / Class (optional)',
      placeholderClass: 'Example: g1 / 4B / TK Besar',
      labelVehicleType: 'Vehicle type (optional)',
      placeholderVehicleType: 'Example: car / MPV / Motor',
      labelPlate: 'License plate (optional)',
      placeholderPlate: 'Example: be 1232 / B 1428 KLA',
      labelPickupName: 'Pickup person name (optional)',
      placeholderPickupName: 'Example: Ibu Sari / pak budi',
      extraOptionsShow: '+ Emergency WA & extra vehicles (optional)',
      extraOptionsHide: 'Hide emergency WA & extra vehicles',
      labelEmergencyWa: 'Emergency WhatsApp number (optional)',
      placeholderEmergencyWa: 'Example: 081234567890',
      extraVehiclesTitle: 'Additional vehicles (optional)',
      addExtraVehicleBtn: 'Add another vehicle',
      extraVehicleNumber: (num) => `Additional vehicle #${num}`,
      removeVehicleBtn: 'Remove',
      labelOptionalNote: 'Note (optional)',
      placeholderOptionalNote: "Dad's / Mom's Car",
      formHelperText:
        'All fields optional · Upper and lower case saved as entered',
      errAtLeastOneField:
        'Please fill in at least one field before saving.',
      editingBanner: (name) => `Editing record: ${name}`,
      clearFormBtn: 'Clear',
      addDataBtn: 'Add data',
      saveChangesBtn: 'Save changes',
      filterLevelLabel: 'Filter by level',
      allLevelsOption: 'All levels',
      searchDataLabel: 'Search records',
      searchPlaceholder: 'Search name, grade, plate, or vehicle...',
      clearFilterAria: 'Clear filter',
      emptyTitle: 'No matching records found',
      emptyDesc:
        'Change the level filter or search query, or add a new record in the form above.',
      colNo: 'No',
      colStudentName: 'Student name',
      colLevel: 'Level',
      colClass: 'Grade',
      colVehicle: 'Vehicle',
      colPlate: 'License plate',
      colPickup: 'Pickup by',
      colActions: 'Actions',
      siblingsWith: (names) => `Siblings: ${names}`,
      editStudentAria: (name) => `Edit ${name}`,
      deleteStudentAria: (name) => `Delete ${name}`,
      emergencyWaShort: 'WA:',
      confirmDeleteTitle: 'Delete Student Record?',
      confirmDeleteDesc: (name, kelas) =>
        kelas
          ? `Record ${name} (Grade ${kelas}) and all linked vehicles will be permanently removed from storage.`
          : `Record ${name} and all linked vehicles will be permanently removed from storage.`,
      confirmDeleteBtn: 'Yes, Delete Record',
      confirmResetTitle: 'Restore Initial Sample Data?',
      confirmResetDesc:
        'The student and vehicle list will be reset to the 3 initial sample records (Preschool, Elementary School, Junior High School). Call history will not be deleted.',
      confirmResetBtn: 'Yes, Restore Data',
    },
    waModal: {
      title: 'School WhatsApp Group',
      subtitle: (fmt) => `Auto-formatted short message: ${fmt}`,
      formatExample: 'STUDENT NAME GRADE ...',
      closeAria: 'Close WhatsApp Group settings',
      serverActiveTitle: 'Server Auto-Send Active',
      serverInactiveTitle: 'Server Gateway Auto-Send Not Configured',
      serverActiveDesc: (groupName) =>
        `Every time a student is called, the message is automatically posted to the group${groupName ? ` (${groupName})` : ''}.`,
      serverInactiveDesc:
        'For 100% automatic sending without opening WhatsApp, configure WHATSAPP_WEBHOOK_URL & WHATSAPP_GROUP_ID in server Secrets. Otherwise, use the "Call & Send to WA" button for 1-tap sharing.',
      labelGroupName: 'WA Group Name (Optional)',
      placeholderGroupName: 'Example: Cahaya Bangsa Pickup Group',
      labelGroupLink: 'WhatsApp Group Invite Link (Optional)',
      invalidLinkError:
        'Enter a valid WhatsApp group link (starting with https://chat.whatsapp.com/... or https://wa.me/...).',
      toggleAutoCopy: 'Auto-copy message when calling a student',
      toggleIncludeVehicle: 'Include license plate & vehicle info in message',
      previewTitle: 'Sample WhatsApp Group Message',
      testSendBtn: 'Test Send to WA',
      openGroupBtn: 'Open WA Group',
      defaultGroupName: 'Cahaya Bangsa School Pickup Group',
    },
  },
};
