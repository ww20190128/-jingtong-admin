import { mount, config, createLocalVue } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Vuex from 'vuex'
import AppEditor from '../../../src/components/common/AppEditor'

const localVue = createLocalVue()
localVue.use(ElementUI)
localVue.use(Vuex)
config.stubs.transition = false

describe('AppEditor.vue', () => {
  describe('test render', () => {
    const wrapper = mount(AppEditor, {
      localVue
    })

    test("render DOM", () => {
      expect(wrapper.is(AppEditor)).toBe(true)
      expect(wrapper.classes('app-editor')).toBe(true)
    })

    afterEach(() => {
      wrapper.destroy()
    })
  })

  describe('test props', () => {
    const mockFn = jest.fn()
    const mockToolbar = [
      'dot',  // 加点
      'line', // 加下划线
      'red',  // 标红
    ]
    const wrapper = mount(AppEditor, {
      localVue,
      propsData: {
        toolbar: mockToolbar,
        change: mockFn
      }
    })

    const { value, placeholder, toolbar, minRows, maxRows, maxImageSize, change } = wrapper.vm.$options.props

    test('value is type of String', () => {
      expect(value.type).toBe(String)
    })

    test('value is not required', () => {
      expect(value.required).toBeFalsy()
      expect(value.default).toBeDefined()
    })

    test('placeholder is type of String', () => {
      expect(placeholder.type).toBe(String)
    })

    test('placeholder is not required', () => {
      expect(placeholder.required).toBeFalsy()
      expect(placeholder.default).toBeDefined()
    })

    test('toolbar is type of Array', () => {
      expect(toolbar.type).toBe(Array)
    })

    test('toolbar is not required', () => {
      expect(toolbar.required).toBeFalsy()
      expect(toolbar.default).toBeDefined()
    })

    test('toolbar is valid', () => {
      expect(wrapper.findAll('.app-editor-header .editor-btn').length).toBe(mockToolbar.length)
    })

    test('minRows is type of Number', () => {
      expect(minRows.type).toBe(Number)
    })

    test('minRows is not required', () => {
      expect(minRows.required).toBeFalsy()
      expect(minRows.default).toBeDefined()
    })

    test('maxRows is type of Number', () => {
      expect(maxRows.type).toBe(Number)
    })

    test('maxRows is not required', () => {
      expect(maxRows.required).toBeFalsy()
      expect(maxRows.default).toBeDefined()
    })

    test('maxImageSize is type of Number', () => {
      expect(maxImageSize.type).toBe(Number)
    })

    test('maxImageSize is not required', () => {
      expect(maxImageSize.required).toBeFalsy()
      expect(maxImageSize.default).toBeDefined()
    })

    test('change is type of Function', () => {
      expect(change.type).toBe(Function)
    })

    test('change is not required', () => {
      expect(change.required).toBeFalsy()
      expect(change.default).toBeDefined()
    })

    test('call method if value change', async () => {
      wrapper.find('.app-editor-content').findComponent('textarea').trigger('change')
      expect(mockFn).toBeCalled()
      expect(mockFn).toHaveBeenCalledTimes(1)
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })

  describe('test computed', () => {
    const wrapper = mount(AppEditor, {
      localVue,
      propsData: {
        toolbar: ['dot', 'line', 'red']
      }
    })

    test('return buttons correctly if normal config', () => {
      expect(wrapper.vm.buttons.map(button => button.tag)).toEqual(['dot', 'line', 'red'])
    })

    test('return buttons correctly if have error config', async () => {
      await wrapper.setProps({
        toolbar: ['formula', 'library', 'no']
      })
      expect(wrapper.vm.buttons.map(button => button.tag)).toEqual([ 'formula', 'library'])

      await wrapper.setProps({
        toolbar: ['aaa']
      })
      expect(wrapper.vm.buttons.map(button => button.tag)).toEqual([])
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })
})



