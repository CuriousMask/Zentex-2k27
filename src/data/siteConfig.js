export const SITE_CONFIG = {
  brandName: 'ZENTEX',
  edition: '2K27',
  fullTitle: 'ZENTEX 2K27',
  tagline: 'Where Tech Meets Talent',
  dateFull: '30 January 2027',
  dateShort: '30 JAN 2027',
  themeYear: 'Theme // 2027',
  themeTitle: 'Technology and Innovation',
  collegeName: 'New Prince Shri Bhavani Arts and Science College',
  departmentName: 'Department of Computer Science & Computer Application',
  departmentShort: 'ZENTEX 2K27 // DEPT. OF COMPUTER SCIENCE & COMPUTER APPLICATION',
  eligibilityPolicy: 'New Prince Shri Bhavani Arts and Science College students only. Students must be verified against the approved college student roster, then validated for eligibility for the selected event.',
  paymentPolicy: 'All applicable fees are paid offline to the symposium coordinator. No online payment gateway is used on this portal.',
  contacts: [
    {
      name: 'Lokesh',
      department: 'CSAI',
      phone: '93631 11503',
      display: 'Lokesh (CSAI) – 93631 11503',
    },
    {
      name: 'Ramya',
      department: 'BCA',
      phone: '90479 24092',
      display: 'Ramya (BCA) – 90479 24092',
    },
  ],
  socialLinks: [
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/newprincearts_official?fqnt=bGs1d2RqcnlyNnRj',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/school/newprincearts/',
    },
  ],
  navLinks: [
    { label: 'Home', to: '/#home', hash: '#home' },
    { label: 'About', to: '/#about', hash: '#about' },
    { label: 'Technical Events', to: '/#technical-events', hash: '#technical-events' },
    { label: 'Non-Technical Events', to: '/#non-technical-events', hash: '#non-technical-events' },
    { label: 'Chief Guest', to: '/#chief-guest', hash: '#chief-guest' },
    { label: 'Prizes', to: '/#prizes', hash: '#prizes' },
  ],
  routes: {
    home: '/',
    eventDetail: '/events/:slug',
    register: '/register',
    registerSuccess: '/register/success',
  },
}

export const DEPARTMENTS = [
  'Computer Science',
  'Computer Science with AI',
  'Computer Application (BCA)',
  'Microbiology',
  'Biotechnology',
  'Biochemistry',
  'Life Science',
  'B.Com',
]

export const BCOM_SECTIONS = ['A', 'B', 'A & F']

export const ACADEMIC_YEARS = ['First Year', 'Second Year', 'Third Year']
