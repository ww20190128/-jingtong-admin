import { mount, config, createLocalVue } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Vuex from 'vuex'
import TextEllipsis from '../../../src/components/common/TextEllipsis'

const localVue = createLocalVue()
localVue.use(ElementUI)
localVue.use(Vuex)
config.stubs.transition = false

describe('TextEllipsis', () => {
  describe('test render', () => {
    const wrapper = mount(TextEllipsis, {
      localVue
    })

    test("render DOM", () => {
      expect(wrapper.is(TextEllipsis)).toBe(true)
      expect(wrapper.classes('text-ellipsis')).toBe(true)
    })

    afterEach(() => {
      wrapper.destroy()
    })
  })

  describe('test props', () => {
    const wrapper = mount(TextEllipsis, {
      localVue
    })

    const { line, text, backgroundColor } = wrapper.vm.$options.props

    test('line is type of Number', () => {
      expect(line.type).toBe(Number)
    })

    test('line is not required', () => {
      expect(line.required).toBeFalsy()
      expect(line.default).toBeDefined()
    })

    test('text is type of String', () => {
      expect(text.type).toBe(String)
    })

    test('text is not required', () => {
      expect(text.required).toBeFalsy()
      expect(text.default).toBeDefined()
    })

    test('backgroundColor is type of String', () => {
      expect(backgroundColor.type).toBe(String)
    })

    test('backgroundColor is not required', () => {
      expect(backgroundColor.required).toBeFalsy()
      expect(backgroundColor.default).toBeDefined()
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })

  describe('test computed', () => {
    const wrapper = mount(TextEllipsis, {
      localVue,
      propsData: {
        line: 3,
        backgroundColor: '#ff0'
      },
    })

    test('return textStyle Object', async () => {
      expect(wrapper.vm.textStyle).toEqual({
        '-webkit-line-clamp': ''
      })

      await wrapper.setData({
        isEllipsis: true
      })

      expect(wrapper.vm.textStyle).toEqual({
        '-webkit-line-clamp': 3
      })
    })

    test('return buttonStyle Object', () => {
      expect(wrapper.vm.buttonStyle).toEqual({
        'background-color': '#ff0'
      })
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })
})

