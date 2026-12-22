path = 'src/components/ArtSchoolHeroBanner.tsx'
content = open(path).read()

target = '''            {/* Additional School Info / Description Text */}
            <p
              className={`mt-5 text-[#293548] leading-[1.78] font-normal whitespace-pre-line max-w-[60ch] ${
                compactPreview ? 'text-xs sm:text-[13px] line-clamp-5' : 'text-[15px] sm:text-base lg:text-[16.5px]'
              }`}
            >
              {description}
            </p>'''

addition = '''            {/* About Section Prospectus Excerpt in Right Hero Area */}
            {!compactPreview && school?.aboutInstitution && school.aboutInstitution.trim() !== description.trim() && (
              <div className="mt-5 p-4 sm:p-4.5 rounded-xl border border-[#DFC686]/70 bg-[#F9F6EE] text-slate-700 text-xs sm:text-[13.5px] leading-relaxed shadow-xs">
                <div className="font-semibold text-[#192868] ao-theme-heading mb-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#9E7422]"></span>
                  <span>Institutional Overview &amp; Philosophy</span>
                </div>
                <p className="line-clamp-3 italic text-slate-600">
                  &ldquo;{school.aboutInstitution}&rdquo;
                </p>
              </div>
            )}'''

if target in content:
    new_content = content.replace(target, target + '\n\n' + addition)
    open(path, 'w').write(new_content)
    print('Successfully updated ArtSchoolHeroBanner.tsx')
else:
    print('Target not found')
